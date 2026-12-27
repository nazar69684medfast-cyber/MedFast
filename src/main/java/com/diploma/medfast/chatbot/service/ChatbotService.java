package com.diploma.medfast.chatbot.service;

import com.diploma.medfast.chatbot.dto.AssessmentDto;
import com.diploma.medfast.chatbot.dto.ChatRequestDto;
import com.diploma.medfast.chatbot.dto.ChatResponseDto;
import com.diploma.medfast.chatbot.dto.WorkflowDto;
import com.diploma.medfast.chatbot.llm.LlmClient;
import com.diploma.medfast.chatbot.navigation.NavigationWorkflow;
import com.diploma.medfast.chatbot.summary.VisitSummaryFactory;
import com.diploma.medfast.chatbot.triage.RedFlag;
import com.diploma.medfast.chatbot.triage.RiskLevel;
import com.diploma.medfast.chatbot.triage.SymptomReport;
import com.diploma.medfast.chatbot.triage.TriageResult;
import com.diploma.medfast.chatbot.triage.TriageRuleEngine;
import com.diploma.medfast.chatbot.triage.TriageSlot;
import com.diploma.medfast.user.model.RoleType;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import tools.jackson.databind.cfg.EnumFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Orchestrates the assistant. The LLM turns the conversation into an
 * {@link AssistantTurn}; the triage rules and the workflow catalog then decide what the
 * user sees. Degrades gracefully when the provider is not configured or fails.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChatbotService {

	private static final String NOT_CONFIGURED = "The assistant is not connected yet. Add your LLM_API_KEY to the backend .env and restart "
			+ "the backend to enable live replies.";

	private static final String FAILED = "Sorry, the assistant is temporarily unavailable. Please try again in a moment.";

	private static final String BUSY = "I'm getting a lot of questions right now. Please wait a minute and try again.";

	private static final String EMPTY_REPLY = "Sorry, I didn't understand that. Could you say it another way?";

	private static final String URGENT_REPLY = "What you describe needs attention right now.";

	private static final String SELF_HARM_REPLY = "I'm really sorry you're going through this, and I'm glad you told me. ";

	private static final String NOTHING_TO_SUMMARIZE = "You haven't told me about any symptoms yet, so there is "
			+ "nothing to summarize. ";

	private static final Pattern QUESTION = Pattern.compile("[^.!?]*\\?\\s*");

	private static final JsonMapper JSON = JsonMapper.builder()
		.enable(EnumFeature.READ_UNKNOWN_ENUM_VALUES_AS_NULL)
		.build();

	private final LlmClient llmClient;

	private final TriageRuleEngine triageRuleEngine;

	public ChatResponseDto reply(ChatRequestDto request, RoleType role) {
		if (!llmClient.isConfigured()) {
			return ChatResponseDto.text(NOT_CONFIGURED);
		}
		try {
			String json = llmClient.completeJson(AssistantPrompt.instructions(role, LocalDate.now()),
					request.messages(), AssistantPrompt.schema());
			return toResponse(JSON.readValue(json, AssistantTurn.class), request.messages().getLast().content(), role);
		}
		catch (HttpClientErrorException.TooManyRequests exception) {
			log.warn("Chatbot provider rate limit reached");
			return ChatResponseDto.text(BUSY);
		}
		catch (Exception exception) {
			log.error("Chatbot completion failed", exception);
			return ChatResponseDto.text(FAILED);
		}
	}

	private ChatResponseDto toResponse(AssistantTurn turn, String lastMessage, RoleType role) {
		if (triageRuleEngine.isWarningSign(lastMessage)
				&& !triageRuleEngine.evaluate(turn.symptoms()).redFlags().isEmpty()) {
			// "I have chest pain, how do I book?" must not be answered with booking
			// steps.
			return assess(turn);
		}
		if (turn.intent() == AssistantIntent.OTHER && !AssistantPrompt.NO_WORKFLOW.equals(turn.workflow())) {
			return navigate(turn.workflow(), role);
		}
		return switch (turn.intent()) {
			case SYMPTOMS, VISIT_SUMMARY -> assess(turn);
			case NAVIGATION -> navigate(turn.workflow(), role);
			case OTHER -> ChatResponseDto.text(turn.reply().isBlank() ? EMPTY_REPLY : turn.reply());
		};
	}

	private ChatResponseDto assess(AssistantTurn turn) {
		SymptomReport report = turn.symptoms();
		TriageResult result = triageRuleEngine.evaluate(report);
		if (result.redFlags().contains(RedFlag.SELF_HARM)) {
			return ChatResponseDto.text(SELF_HARM_REPLY + result.recommendation());
		}
		if (turn.intent() == AssistantIntent.VISIT_SUMMARY && report.mainSymptoms().isEmpty() && !result.complete()) {
			return ChatResponseDto.text(NOTHING_TO_SUMMARIZE + TriageSlot.MAIN_SYMPTOM.getQuestion());
		}
		return new ChatResponseDto(assessmentReply(turn.reply(), result), new AssessmentDto(result.complete(),
				result.missing(), VisitSummaryFactory.create(report, result), report), null);
	}

	private String assessmentReply(String llmReply, TriageResult result) {
		if (result.riskLevel() == RiskLevel.URGENT) {
			return URGENT_REPLY;
		}
		// Only the questions from TriageSlot are asked, so any the LLM added are dropped.
		String acknowledgement = QUESTION.matcher(llmReply).replaceAll("").strip();
		String question = result.complete() ? "" : result.missing().getFirst().getQuestion();
		String reply = (acknowledgement + " " + question).strip();
		return reply.isEmpty() ? "Here is your summary." : reply;
	}

	private ChatResponseDto navigate(String workflowName, RoleType role) {
		Optional<NavigationWorkflow> match = Arrays.stream(NavigationWorkflow.values())
			.filter(workflow -> workflow.name().equals(workflowName))
			.findFirst();
		if (match.isEmpty()) {
			String topics = NavigationWorkflow.availableTo(role)
				.stream()
				.map(workflow -> "• " + workflow.getTitle())
				.collect(Collectors.joining("\n"));
			return ChatResponseDto.text("I don't have a guide for that. I can show you how to:\n" + topics);
		}
		NavigationWorkflow workflow = match.get();
		if (!workflow.isAvailableTo(role)) {
			String roles = workflow.getRoles()
				.stream()
				.sorted()
				.map(allowed -> allowed.name().toLowerCase())
				.collect(Collectors.joining(" or "));
			return ChatResponseDto
				.text("\"" + workflow.getTitle() + "\" is only available in a " + roles + " account.");
		}
		return new ChatResponseDto("Here are the steps:", null, WorkflowDto.from(workflow));
	}

}
