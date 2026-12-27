package com.diploma.medfast.chatbot.triage;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Objects;

/**
 * Everything the patient has said about their symptoms so far, in a structured form. The
 * LLM only fills this in; the risk level is decided by {@link TriageRuleEngine}.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
@Schema(description = "Structured symptom details collected during the conversation")
public record SymptomReport(

		@Size(max = 20) List<@Size(max = 300) String> mainSymptoms,

		@Schema(description = "Duration in the patient's words", example = "3 days") @Size(max = 300) String duration,

		Integer durationHours,

		@Schema(description = "From 1 to 10") Integer severityScore,

		SeverityLevel severityLevel,

		@Size(max = 20) List<@Size(max = 300) String> associatedSymptoms,

		@Schema(description = "True when the patient said there are no other symptoms") Boolean noAssociatedSymptoms,

		@Schema(description = "When it started and how it changed") @Size(max = 1000) String timeline,

		Boolean worsening,

		@Schema(description = "Medication, allergies, conditions and other relevant facts") @Size(
				max = 20) List<@Size(max = 300) String> context,

		@Size(max = 20) List<RiskFactor> riskFactors,

		@Size(max = 20) List<RedFlag> redFlags,

		@Schema(description = "Details the patient was asked for but could not give") @Size(
				max = 20) List<TriageSlot> unknownSlots) {

	public SymptomReport {
		mainSymptoms = clean(mainSymptoms);
		associatedSymptoms = clean(associatedSymptoms);
		context = clean(context);
		riskFactors = clean(riskFactors);
		redFlags = clean(redFlags);
		unknownSlots = clean(unknownSlots);
		if (durationHours != null && durationHours < 0) {
			durationHours = null;
		}
		if (severityScore != null && (severityScore < 1 || severityScore > 10)) {
			severityScore = null;
		}
		if (severityScore != null) {
			severityLevel = SeverityLevel.fromScore(severityScore);
		}
	}

	private static <T> List<T> clean(List<T> values) {
		if (values == null) {
			return List.of();
		}
		return values.stream()
			.filter(Objects::nonNull)
			.filter(value -> !(value instanceof String text) || !text.isBlank())
			.distinct()
			.toList();
	}

}
