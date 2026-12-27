package com.diploma.medfast.chatbot.triage;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/**
 * Rule-based evaluation layer. The risk level comes only from the rules below, never from
 * the LLM, so the same details always give the same result and every result can be
 * explained by the rules that matched.
 */
@Component
public class TriageRuleEngine {

	private static final int THREE_DAYS = 72;

	private static final int TWO_WEEKS = 14 * 24;

	private static final String URGENT_ADVICE = "Call 112 now or go to the nearest emergency department. "
			+ "Do not wait for an appointment in MedFast.";

	private static final String SELF_HARM_ADVICE = "If you are in danger right now, call 112. "
			+ "Please also reach out to a local crisis line or someone you trust, and do not stay alone with this.";

	private static final String MEDIUM_ADVICE = "Arrange to see a doctor within the next few days. If you have a "
			+ "referral, open \"Book\" to choose a time. If you don't, write to your doctor in \"Messages\". "
			+ "Call 112 if you suddenly feel much worse.";

	private static final String LOW_ADVICE = "This can usually be managed at home for now: rest, drink enough water "
			+ "and keep an eye on it. See a doctor if it gets worse or does not improve within a few days.";

	private static final List<Rule> RULES = List.of(
			new Rule(RiskLevel.URGENT, r -> r.severityScore() != null && r.severityScore() >= 9,
					r -> "Severity " + r.severityScore() + "/10"),
			new Rule(RiskLevel.MEDIUM, r -> r.severityLevel() == SeverityLevel.SEVERE,
					r -> r.severityScore() == null ? "Described as severe" : "Severity " + r.severityScore() + "/10"),
			new Rule(RiskLevel.MEDIUM, r -> r.severityLevel() == SeverityLevel.MODERATE && lasts(r, THREE_DAYS),
					r -> "Moderate symptoms for 3 days or more"),
			new Rule(RiskLevel.MEDIUM, r -> lasts(r, TWO_WEEKS), r -> "Symptoms for 2 weeks or more"),
			new Rule(RiskLevel.MEDIUM, r -> hasFever(r) && lasts(r, THREE_DAYS),
					r -> "Fever with symptoms for 3 days or more"),
			new Rule(RiskLevel.MEDIUM, r -> Boolean.TRUE.equals(r.worsening()), r -> "Symptoms are getting worse"),
			new Rule(RiskLevel.MEDIUM, r -> r.associatedSymptoms().size() >= 3, r -> "Several associated symptoms"),
			new Rule(RiskLevel.MEDIUM, r -> !r.riskFactors().isEmpty(),
					r -> "Higher-risk patient: "
							+ r.riskFactors().stream().map(RiskFactor::getLabel).collect(Collectors.joining(", "))),
			// Without a number of hours the duration rules above can't be checked.
			new Rule(RiskLevel.MEDIUM, r -> hasDurationInWordsOnly(r),
					r -> "It is not clear how long this has lasted, so a check-up is the safer choice"),
			new Rule(RiskLevel.MEDIUM, r -> !r.unknownSlots().isEmpty() && !missingDetails(r, false).isEmpty(),
					r -> "Some details are not known, so a check-up is the safer choice"));

	public TriageResult evaluate(SymptomReport report) {
		Set<RedFlag> redFlags = findRedFlags(report);
		List<TriageSlot> missing = missingDetails(report, true);

		if (!redFlags.isEmpty()) {
			String advice = redFlags.contains(RedFlag.SELF_HARM) ? SELF_HARM_ADVICE : URGENT_ADVICE;
			List<String> reasons = redFlags.stream().map(flag -> "Warning sign: " + flag.getLabel()).toList();
			return new TriageResult(RiskLevel.URGENT, reasons, advice, missing, redFlags);
		}

		List<String> urgentReasons = matchingReasons(report, RiskLevel.URGENT);
		if (!urgentReasons.isEmpty()) {
			return new TriageResult(RiskLevel.URGENT, urgentReasons, URGENT_ADVICE, missing, redFlags);
		}
		if (!missing.isEmpty()) {
			return new TriageResult(null, List.of(), null, missing, redFlags);
		}

		List<String> mediumReasons = matchingReasons(report, RiskLevel.MEDIUM);
		if (!mediumReasons.isEmpty()) {
			return new TriageResult(RiskLevel.MEDIUM, mediumReasons, MEDIUM_ADVICE, missing, redFlags);
		}
		return new TriageResult(RiskLevel.LOW, List.of("No warning signs, and symptoms are not severe or long-lasting"),
				LOW_ADVICE, missing, redFlags);
	}

	/**
	 * Whether the text itself mentions a warning sign.
	 */
	public boolean isWarningSign(String text) {
		return Arrays.stream(RedFlag.values()).anyMatch(flag -> flag.matches(text));
	}

	private static Set<RedFlag> findRedFlags(SymptomReport report) {
		Set<RedFlag> flags = new LinkedHashSet<>(report.redFlags());
		for (RedFlag flag : RedFlag.values()) {
			if (symptoms(report).anyMatch(flag::matches)) {
				flags.add(flag);
			}
		}
		return flags;
	}

	private static List<String> matchingReasons(SymptomReport report, RiskLevel level) {
		return RULES.stream()
			.filter(rule -> rule.level() == level && rule.condition().test(report))
			.map(rule -> rule.reason().apply(report))
			.toList();
	}

	private static List<TriageSlot> missingDetails(SymptomReport report, boolean acceptUnknown) {
		List<TriageSlot> missing = new ArrayList<>();
		if (report.mainSymptoms().isEmpty()) {
			missing.add(TriageSlot.MAIN_SYMPTOM);
		}
		if (report.durationHours() == null && !hasDurationInWordsOnly(report)) {
			missing.add(TriageSlot.DURATION);
		}
		if (report.severityLevel() == null) {
			missing.add(TriageSlot.SEVERITY);
		}
		if (report.associatedSymptoms().isEmpty() && !Boolean.TRUE.equals(report.noAssociatedSymptoms())) {
			missing.add(TriageSlot.ASSOCIATED_SYMPTOMS);
		}
		if (acceptUnknown) {
			// A main symptom is always needed; the other details may be unknown to the
			// patient.
			missing.removeIf(slot -> slot != TriageSlot.MAIN_SYMPTOM && report.unknownSlots().contains(slot));
		}
		return missing;
	}

	private static Stream<String> symptoms(SymptomReport report) {
		return Stream.concat(report.mainSymptoms().stream(), report.associatedSymptoms().stream());
	}

	private static boolean hasFever(SymptomReport report) {
		return symptoms(report).map(String::toLowerCase)
			.anyMatch(symptom -> symptom.contains("fever") && !symptom.startsWith("no "));
	}

	private static boolean hasDurationInWordsOnly(SymptomReport report) {
		return report.durationHours() == null && report.duration() != null && !report.duration().isBlank();
	}

	private static boolean lasts(SymptomReport report, int hours) {
		return report.durationHours() != null && report.durationHours() >= hours;
	}

	private record Rule(RiskLevel level, Predicate<SymptomReport> condition, Function<SymptomReport, String> reason) {
	}

}
