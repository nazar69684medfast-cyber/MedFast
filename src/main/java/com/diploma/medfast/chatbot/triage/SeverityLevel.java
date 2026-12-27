package com.diploma.medfast.chatbot.triage;

public enum SeverityLevel {

	MILD, MODERATE, SEVERE;

	static SeverityLevel fromScore(int score) {
		if (score >= 7) {
			return SEVERE;
		}
		return score >= 4 ? MODERATE : MILD;
	}

}
