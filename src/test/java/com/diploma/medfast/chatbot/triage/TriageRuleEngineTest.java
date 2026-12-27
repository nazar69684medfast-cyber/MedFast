package com.diploma.medfast.chatbot.triage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class TriageRuleEngineTest {

	private final TriageRuleEngine engine = new TriageRuleEngine();

	@ParameterizedTest
	@CsvSource({ "2, 24, LOW", "5, 24, LOW", "5, 72, MEDIUM", "2, 72, LOW", "2, 336, MEDIUM", "7, 2, MEDIUM",
			"8, 2, MEDIUM", "9, 2, URGENT", "10, 2, URGENT" })
	void shouldClassifyBySeverityAndDuration(int severity, int hours, RiskLevel expected) {
		TriageResult result = engine.evaluate(report("headache", hours, severity, List.of("nausea")));

		assertEquals(expected, result.riskLevel());
		assertFalse(result.reasons().isEmpty());
		assertTrue(result.missing().isEmpty());
	}

	@Test
	void shouldAskForMissingDetailsInOrderBeforeAssigningRisk() {
		TriageResult result = engine.evaluate(report("headache", null, null, List.of()));

		assertFalse(result.complete());
		assertNull(result.recommendation());
		assertEquals(List.of(TriageSlot.DURATION, TriageSlot.SEVERITY, TriageSlot.ASSOCIATED_SYMPTOMS),
				result.missing());
	}

	@ParameterizedTest
	@ValueSource(strings = { "chest pain", "Pain in my chest", "shortness of breath", "can't breathe", "slurred speech",
			"fainted", "vomiting blood", "swollen tongue", "sudden severe headache", "suicidal thoughts",
			"my chest hurts", "can’t catch my breath", "one side of my face is numb", "face is drooping on one side",
			"my tongue is swollen", "blacked out", "threw up blood", "blood in my vomit" })
	void shouldBeUrgentForWarningSignEvenWhenTheLlmDoesNotFlagIt(String symptom) {
		TriageResult result = engine.evaluate(report(symptom, null, null, List.of()));

		assertEquals(RiskLevel.URGENT, result.riskLevel());
	}

	@ParameterizedTest
	@ValueSource(strings = { "no chest pain", "without shortness of breath", "sore throat", "chest cold",
			"swollen ankle", "mild headache", "can't breathe through my nose", "rash on one side of my face" })
	void shouldNotTreatOtherSymptomsAsWarningSigns(String symptom) {
		TriageResult result = engine.evaluate(report("cough", 24, 2, List.of(symptom)));

		assertEquals(RiskLevel.LOW, result.riskLevel());
	}

	@Test
	void shouldGiveSupportiveAdviceForSelfHarm() {
		SymptomReport report = new SymptomReport(List.of(), null, null, null, null, List.of(), null, null, null,
				List.of(), List.of(), List.of(RedFlag.SELF_HARM), List.of());

		TriageResult result = engine.evaluate(report);

		assertEquals(RiskLevel.URGENT, result.riskLevel());
		assertTrue(result.recommendation().contains("crisis line"));
	}

	@Test
	void shouldRaiseRiskForVulnerablePatient() {
		SymptomReport report = new SymptomReport(List.of("headache"), "1 day", 24, 3, null, List.of(), true, null,
				false, List.of(), List.of(RiskFactor.PREGNANCY), List.of(), List.of());

		TriageResult result = engine.evaluate(report);

		assertEquals(RiskLevel.MEDIUM, result.riskLevel());
		assertEquals(List.of("Higher-risk patient: pregnancy"), result.reasons());
	}

	@Test
	void shouldNotBeLowWhenTheDurationIsOnlyKnownInWords() {
		SymptomReport report = new SymptomReport(List.of("shoulder pain"), "several months", null, 2, null, List.of(),
				true, null, false, List.of(), List.of(), List.of(), List.of());

		TriageResult result = engine.evaluate(report);

		assertEquals(RiskLevel.MEDIUM, result.riskLevel());
		assertTrue(result.missing().isEmpty());
	}

	@Test
	void shouldNotKeepAskingForDetailsThePatientDoesNotKnow() {
		SymptomReport report = new SymptomReport(List.of("rash"), null, null, 3, null, List.of(), true, null, false,
				List.of(), List.of(), List.of(), List.of(TriageSlot.DURATION));

		TriageResult result = engine.evaluate(report);

		assertEquals(RiskLevel.MEDIUM, result.riskLevel());
		assertTrue(result.missing().isEmpty());
	}

	private static SymptomReport report(String symptom, Integer hours, Integer severity, List<String> associated) {
		return new SymptomReport(List.of(symptom), null, hours, severity, null, associated, false, null, false,
				List.of(), List.of(), List.of(), List.of());
	}

}
