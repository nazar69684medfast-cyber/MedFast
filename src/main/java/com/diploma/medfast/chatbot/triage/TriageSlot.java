package com.diploma.medfast.chatbot.triage;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * The details every triage must collect, in the order they are asked. Keeping the
 * questions here means each patient is asked the same things.
 */
@Getter
@RequiredArgsConstructor
public enum TriageSlot {

	MAIN_SYMPTOM("What symptom is bothering you the most?"), DURATION("How long have you had this?"),
	SEVERITY("How severe is it on a scale from 1 (barely noticeable) to 10 (the worst you can imagine)?"),
	ASSOCIATED_SYMPTOMS("Have you noticed any other symptoms, such as fever, nausea, dizziness or a rash?");

	private final String question;

}
