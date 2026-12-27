package com.diploma.medfast.chatbot.summary;

import com.diploma.medfast.chatbot.dto.VisitSummaryDto;
import com.diploma.medfast.chatbot.triage.SymptomReport;
import com.diploma.medfast.chatbot.triage.TriageResult;
import java.util.List;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

/**
 * Turns the collected details and the triage result into a visit summary.
 */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class VisitSummaryFactory {

	public static VisitSummaryDto create(SymptomReport report, TriageResult result) {
		List<String> associated = report.associatedSymptoms();
		if (associated.isEmpty() && Boolean.TRUE.equals(report.noAssociatedSymptoms())) {
			associated = List.of("None reported");
		}
		return new VisitSummaryDto(null, null, report.mainSymptoms(), report.duration(), severity(report), associated,
				report.timeline(), report.context(), result.riskLevel(), result.reasons(), result.recommendation());
	}

	private static String severity(SymptomReport report) {
		if (report.severityLevel() == null) {
			return null;
		}
		String level = report.severityLevel().name().toLowerCase();
		return report.severityScore() == null ? level : report.severityScore() + "/10 (" + level + ")";
	}

}
