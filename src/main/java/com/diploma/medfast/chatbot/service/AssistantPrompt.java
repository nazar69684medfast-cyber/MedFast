package com.diploma.medfast.chatbot.service;

import com.diploma.medfast.chatbot.navigation.NavigationWorkflow;
import com.diploma.medfast.chatbot.triage.RedFlag;
import com.diploma.medfast.chatbot.triage.RiskFactor;
import com.diploma.medfast.chatbot.triage.SeverityLevel;
import com.diploma.medfast.chatbot.triage.TriageSlot;
import com.diploma.medfast.user.model.RoleType;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * The instructions and the JSON schema for {@link AssistantTurn}. The LLM interprets the
 * conversation; risk levels and navigation steps are added afterwards by our own code.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
final class AssistantPrompt {

	static final String NO_WORKFLOW = "NONE";

	private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("EEEE, d MMMM yyyy",
			Locale.ENGLISH);

	private static final String INSTRUCTIONS = """
			You are the MedFast Assistant inside the MedFast clinic web application. The user is a %s.
			Read the whole conversation and return JSON that describes the user's latest message.

			intent:
			- SYMPTOMS: they describe a health problem or answer a question about it. Also use it when a
			  message mentions a symptom together with something else.
			- VISIT_SUMMARY: they ask to summarize what they told you or to prepare for a visit.
			- NAVIGATION: they ask where something is or how to do something in the app, or just name
			  the task, such as "book a visit".
			- OTHER: greetings, thanks, general questions, anything else.

			reply: one or two short, warm, plain sentences in English.
			- For SYMPTOMS and VISIT_SUMMARY: acknowledge what they said and answer a direct question if they
			  asked one. Do not ask about symptoms, because the app adds the next question itself. Do not
			  state a risk level or urgency, because the app adds that too. Never diagnose, name a possible
			  condition, or recommend a medicine or dose.
			- For NAVIGATION: leave it empty. The app shows the steps.
			- For OTHER: answer briefly. You can help with symptoms, visit summaries and finding things in the
			  app. If the question is unrelated to health or MedFast, say so kindly. Never invent app features.
			- The clinic is in Europe: the emergency number is 112. Never mention 911 or 988.
			- If the user mentions suicide or self-harm, use SYMPTOMS, respond with care, and add SELF_HARM.

			workflow: for NAVIGATION, the one workflow that matches the request, otherwise NONE. Pick a
			workflow even if it belongs to another role; the app explains that. If nothing matches, use NONE.
			%s

			symptoms: everything the user has said about their health in the whole conversation, in English.
			- Only record what the user stated, exactly as they stated it. Never guess, merge or add details.
			  Use null or an empty list for anything they did not say.
			- mainSymptoms: the complaint they came with. associatedSymptoms: other symptoms they have. Never
			  list a symptom they said they do not have.
			- noAssociatedSymptoms: true only if they said they have no other symptoms.
			- duration: in their words, such as "3 days". durationHours: the same as a number of hours. This is
			  the one value to estimate when they are not exact: "since yesterday" is 24, "a couple of weeks"
			  is 336, "several months" is 2160. Today is %s. Use null only if they gave no duration at all.
			- severityScore: only if they gave a number from 1 to 10. severityLevel: only if they used words
			  such as mild, moderate, bad or severe.
			- timeline: when it started and how it changed, in one short sentence.
			- worsening: true only if they said it is getting worse over time. Being worse at a certain time of
			  day does not count.
			- context: medication, allergies, conditions, recent events and other facts useful to a doctor.
			- riskFactors: only those clearly stated.
			- redFlags: warning signs they clearly reported having now. Do not infer them.
			- unknownSlots: details they were asked for and could not or did not want to give. If they answer the
			  question about severity with "no idea", "not sure" or "skip", add SEVERITY. Do the same for
			  DURATION and ASSOCIATED_SYMPTOMS.
			""";

	static String instructions(RoleType role, LocalDate today) {
		String workflows = Arrays.stream(NavigationWorkflow.values())
			.map(workflow -> "- " + workflow.name() + ": " + workflow.getTitle() + " ("
					+ workflow.getRoles()
						.stream()
						.sorted()
						.map(allowed -> allowed.name().toLowerCase())
						.collect(Collectors.joining(", "))
					+ ")")
			.collect(Collectors.joining("\n"));
		return INSTRUCTIONS.formatted(role.name().toLowerCase(), workflows, today.format(DATE_FORMAT));
	}

	static Map<String, Object> schema() {
		List<String> workflows = new ArrayList<>(names(NavigationWorkflow.values()));
		workflows.add(NO_WORKFLOW);

		Map<String, Object> symptoms = new LinkedHashMap<>();
		symptoms.put("mainSymptoms", listOf(type("string")));
		symptoms.put("duration", type("string", "null"));
		symptoms.put("durationHours", type("integer", "null"));
		symptoms.put("severityScore", type("integer", "null"));
		symptoms.put("severityLevel", Map.of("anyOf", List.of(oneOf(names(SeverityLevel.values())), type("null"))));
		symptoms.put("associatedSymptoms", listOf(type("string")));
		symptoms.put("noAssociatedSymptoms", type("boolean"));
		symptoms.put("timeline", type("string", "null"));
		symptoms.put("worsening", type("boolean"));
		symptoms.put("context", listOf(type("string")));
		symptoms.put("riskFactors", listOf(oneOf(names(RiskFactor.values()))));
		symptoms.put("redFlags", listOf(oneOf(names(RedFlag.values()))));
		symptoms.put("unknownSlots", listOf(oneOf(names(TriageSlot.values()))));

		Map<String, Object> turn = new LinkedHashMap<>();
		turn.put("intent", oneOf(names(AssistantIntent.values())));
		turn.put("workflow", oneOf(workflows));
		turn.put("symptoms", object(symptoms));
		turn.put("reply", type("string"));
		return object(turn);
	}

	private static Map<String, Object> object(Map<String, Object> properties) {
		return Map.of("type", "object", "properties", properties, "required", List.copyOf(properties.keySet()),
				"additionalProperties", false);
	}

	private static Map<String, Object> listOf(Map<String, Object> items) {
		return Map.of("type", "array", "items", items);
	}

	private static Map<String, Object> oneOf(List<String> values) {
		return Map.of("type", "string", "enum", values);
	}

	private static Map<String, Object> type(String... types) {
		return Map.of("type", types.length == 1 ? types[0] : List.of(types));
	}

	private static List<String> names(Enum<?>[] values) {
		return Arrays.stream(values).map(Enum::name).toList();
	}

}
