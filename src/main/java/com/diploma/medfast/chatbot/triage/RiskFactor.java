package com.diploma.medfast.chatbot.triage;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * Facts about the patient that make otherwise minor symptoms worth a check-up.
 */
@Getter
@RequiredArgsConstructor
public enum RiskFactor {

	PREGNANCY("pregnancy"), YOUNG_CHILD("young child"), OLDER_ADULT("age 65 or over"),
	WEAKENED_IMMUNITY("weakened immunity"), CHRONIC_CONDITION("chronic condition");

	private final String label;

}
