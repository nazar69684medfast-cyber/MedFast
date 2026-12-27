package com.diploma.medfast.chatbot.dto;

import com.diploma.medfast.chatbot.triage.SymptomReport;
import com.diploma.medfast.chatbot.triage.TriageSlot;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "What has been collected about the patient's symptoms so far")
public record AssessmentDto(

		@Schema(description = "True once a risk level has been assigned") boolean complete,

		List<TriageSlot> missing, VisitSummaryDto summary,

		@Schema(description = "Send this back to save the summary") SymptomReport report) {
}
