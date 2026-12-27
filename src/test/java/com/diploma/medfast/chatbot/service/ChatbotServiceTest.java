package com.diploma.medfast.chatbot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.diploma.medfast.chatbot.dto.ChatMessageDto;
import com.diploma.medfast.chatbot.dto.ChatRequestDto;
import com.diploma.medfast.chatbot.dto.ChatResponseDto;
import com.diploma.medfast.chatbot.llm.LlmClient;
import com.diploma.medfast.chatbot.navigation.NavigationWorkflow;
import com.diploma.medfast.chatbot.triage.RiskLevel;
import com.diploma.medfast.chatbot.triage.TriageRuleEngine;
import com.diploma.medfast.user.model.RoleType;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ChatbotServiceTest {

	private static final ChatRequestDto REQUEST = new ChatRequestDto(List.of(new ChatMessageDto("user", "Hello")));

	@Mock
	private LlmClient llmClient;

	private ChatbotService chatbotService;

	@BeforeEach
	void setUp() {
		chatbotService = new ChatbotService(llmClient, new TriageRuleEngine());
	}

	@Test
	void shouldAskTheNextQuestionWhileDetailsAreMissing() {
		ChatResponseDto response = replyTo("""
				{"intent":"SYMPTOMS","workflow":"NONE","reply":"Sorry to hear that.",
				 "symptoms":{"mainSymptoms":["headache"]}}""", RoleType.PATIENT);

		assertEquals("Sorry to hear that. How long have you had this?", response.reply());
		assertFalse(response.assessment().complete());
		assertNull(response.assessment().summary().riskLevel());
	}

	@Test
	void shouldDropQuestionsAddedByTheLlm() {
		ChatResponseDto response = replyTo("""
				{"intent":"SYMPTOMS","workflow":"NONE","reply":"Sorry to hear that. Did you take anything for it?",
				 "symptoms":{"mainSymptoms":["headache"]}}""", RoleType.PATIENT);

		assertEquals("Sorry to hear that. How long have you had this?", response.reply());
	}

	@Test
	void shouldNotAskQuestionsWhenUrgent() {
		ChatResponseDto response = replyTo("""
				{"intent":"SYMPTOMS","workflow":"NONE","reply":"Tell me more.",
				 "symptoms":{"mainSymptoms":["chest pain"]}}""", RoleType.PATIENT);

		assertEquals("What you describe needs attention right now.", response.reply());
		assertEquals(RiskLevel.URGENT, response.assessment().summary().riskLevel());
	}

	@Test
	void shouldRespondWithSupportInsteadOfASummaryForSelfHarm() {
		ChatResponseDto response = replyTo("""
				{"intent":"SYMPTOMS","workflow":"NONE","reply":"","symptoms":{"redFlags":["SELF_HARM"]}}""",
				RoleType.PATIENT);

		assertNull(response.assessment());
		assertTrue(response.reply().contains("112"));
	}

	@Test
	void shouldNotSummarizeWhenNothingWasCollected() {
		ChatResponseDto response = replyTo("""
				{"intent":"VISIT_SUMMARY","workflow":"NONE","reply":"Here is your summary.","symptoms":{}}""",
				RoleType.PATIENT);

		assertNull(response.assessment());
		assertTrue(response.reply().contains("nothing to summarize"));
	}

	@Test
	void shouldReturnSummaryWithRiskOnceDetailsAreCollected() {
		ChatResponseDto response = replyTo("""
				{"intent":"SYMPTOMS","workflow":"NONE","reply":"Thank you.",
				 "symptoms":{"mainSymptoms":["headache"],"duration":"4 days","durationHours":96,"severityScore":6,
				 "associatedSymptoms":[],"noAssociatedSymptoms":true}}""", RoleType.PATIENT);

		assertTrue(response.assessment().complete());
		assertEquals(RiskLevel.MEDIUM, response.assessment().summary().riskLevel());
		assertEquals("6/10 (moderate)", response.assessment().summary().severity());
		assertEquals(List.of("None reported"), response.assessment().summary().associatedSymptoms());
	}

	@Test
	void shouldTakeNavigationStepsFromTheCatalog() {
		ChatResponseDto response = replyTo(
				"""
						{"intent":"NAVIGATION","workflow":"BOOK_APPOINTMENT","reply":"Go to the Calendar page.","symptoms":{}}""",
				RoleType.PATIENT);

		assertEquals(NavigationWorkflow.BOOK_APPOINTMENT.getSteps(), response.workflow().steps());
		assertFalse(response.reply().contains("Calendar"));
	}

	@Test
	void shouldPutWarningSignsBeforeNavigation() {
		ChatRequestDto request = new ChatRequestDto(
				List.of(new ChatMessageDto("user", "I have chest pain, how do I book a visit?")));

		ChatResponseDto response = replyTo("""
				{"intent":"NAVIGATION","workflow":"BOOK_APPOINTMENT","reply":"",
				 "symptoms":{"mainSymptoms":["chest pain"]}}""", RoleType.PATIENT, request);

		assertNull(response.workflow());
		assertEquals(RiskLevel.URGENT, response.assessment().summary().riskLevel());
	}

	@Test
	void shouldNotGiveStepsForAnotherRole() {
		ChatResponseDto response = replyTo("""
				{"intent":"NAVIGATION","workflow":"ISSUE_REFERRAL","reply":"","symptoms":{}}""", RoleType.PATIENT);

		assertNull(response.workflow());
		assertEquals("\"Issue a referral\" is only available in a doctor account.", response.reply());
	}

	@Test
	void shouldListAvailableGuidesWhenNoWorkflowMatches() {
		ChatResponseDto response = replyTo("""
				{"intent":"NAVIGATION","workflow":"NONE","reply":"","symptoms":{}}""", RoleType.ADMIN);

		assertTrue(response.reply().contains("See statistics"));
		assertFalse(response.reply().contains("Book an appointment"));
	}

	@Test
	void shouldDegradeGracefullyWhenTheReplyIsNotJson() {
		ChatResponseDto response = replyTo("not json", RoleType.PATIENT);

		assertTrue(response.reply().contains("temporarily unavailable"));
	}

	private ChatResponseDto replyTo(String json, RoleType role) {
		return replyTo(json, role, REQUEST);
	}

	private ChatResponseDto replyTo(String json, RoleType role, ChatRequestDto request) {
		when(llmClient.isConfigured()).thenReturn(true);
		when(llmClient.completeJson(any(), any(), any())).thenReturn(json);
		return chatbotService.reply(request, role);
	}

}
