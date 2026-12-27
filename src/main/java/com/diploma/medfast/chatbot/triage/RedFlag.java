package com.diploma.medfast.chatbot.triage;

import java.util.regex.Pattern;
import lombok.Getter;

/**
 * Warning signs that always make a triage urgent. The LLM reports them, and the pattern
 * is a second check on the symptoms it extracted in case it misses one.
 */
@Getter
public enum RedFlag {

	CHEST_PAIN("chest pain", "chest (pain|pressure|tightness|hurts)|(pain|pressure|tightness) in (my |the )?chest"),
	// A blocked nose is not a warning sign.
	BREATHING_DIFFICULTY("difficulty breathing",
			"shortness of breath|short of breath|gasping for (air|breath)|can(no|'|’)t catch my breath"
					+ "|((trouble|difficulty|struggling|hard|unable) (to )?|can(no|'|’)t )breath(e|ing)?+"
					+ "(?!( \\w+)? through (my |the )?nose)"),
	STROKE_SIGNS("possible stroke signs",
			"slurred speech|speech is slurred|fac(e|ial) (is )?droop|(one[- ]sided|sudden) (weakness|numbness)"
					+ "|(numb|weak|droop)\\w*( \\w+){0,3} one side"
					+ "|one side of (my |the |his |her )?(face|body)( \\w+){0,2} (numb|weak|droop)"),
	LOSS_OF_CONSCIOUSNESS("loss of consciousness",
			"(loss of|lost) consciousness|unconscious|faint(ed|ing)|(passed|blacked) out"),
	SEIZURE("seizure", "seizure|convulsion"),
	SEVERE_BLEEDING("severe bleeding", "(severe|heavy|uncontrolled) bleeding|bleeding (that )?(won't|will not) stop"),
	BLOOD_IN_VOMIT_OR_COUGH("vomiting or coughing blood",
			"(vomit|cough|throw|threw)\\w* (up )?blood|blood in (my |the )?(vomit|sputum)"),
	SEVERE_ALLERGIC_REACTION("severe allergic reaction",
			"anaphyla|(throat|tongue|lips) (is |are )?(swell|swollen)|swelling of (the |my )?(throat|tongue|face)"
					+ "|swollen (throat and|tongue)"),
	SUDDEN_SEVERE_HEADACHE("sudden severe headache", "thunderclap|(sudden|worst)\\W+(\\w+ )?headache"),
	STIFF_NECK_WITH_FEVER("stiff neck with fever", null), CONFUSION("sudden confusion", "confusion|disoriented"),
	POISONING_OR_OVERDOSE("poisoning or overdose", "overdos|poison(ed|ing)"),
	SELF_HARM("thoughts of self-harm", "suicid|self[- ]harm|end(ing)? my life|kill(ing)? myself");

	private static final Pattern NEGATED = Pattern.compile("^(no|without|denies|never)\\b", Pattern.CASE_INSENSITIVE);

	private final String label;

	private final Pattern pattern;

	RedFlag(String label, String regex) {
		this.label = label;
		this.pattern = regex == null ? null : Pattern.compile(regex, Pattern.CASE_INSENSITIVE);
	}

	boolean matches(String symptom) {
		return pattern != null && !NEGATED.matcher(symptom.strip()).find() && pattern.matcher(symptom).find();
	}

}
