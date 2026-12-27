package com.diploma.medfast.chatbot.dto;

import com.diploma.medfast.chatbot.triage.RiskLevel;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "Structured summary of the patient's symptoms for a healthcare professional")
public record VisitSummaryDto(

		@Schema(description = "Null until the summary is saved") Long id,

		LocalDateTime createdAt, List<String> mainSymptoms, String duration, String severity,
		List<String> associatedSymptoms, String timeline, List<String> context,

		@Schema(description = "Null while required details are missing") RiskLevel riskLevel,

		@Schema(description = "The rules that led to the risk level") List<String> riskReasons,

		String recommendation) {
}
