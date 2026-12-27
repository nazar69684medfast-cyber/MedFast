package com.diploma.medfast.chatbot.triage;

import java.util.List;
import java.util.Set;

/**
 * Outcome of the rules. While required details are still missing, the risk level and
 * recommendation are null.
 */
public record TriageResult(RiskLevel riskLevel, List<String> reasons, String recommendation, List<TriageSlot> missing,
		Set<RedFlag> redFlags) {

	public boolean complete() {
		return riskLevel != null;
	}

}
