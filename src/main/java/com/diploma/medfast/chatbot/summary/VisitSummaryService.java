package com.diploma.medfast.chatbot.summary;

import com.diploma.medfast.chatbot.dto.VisitSummaryDto;
import com.diploma.medfast.chatbot.triage.SymptomReport;
import com.diploma.medfast.chatbot.triage.TriageResult;
import com.diploma.medfast.chatbot.triage.TriageRuleEngine;
import com.diploma.medfast.patient.repository.PatientRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VisitSummaryService {

	private final VisitSummaryRepository visitSummaryRepository;

	private final PatientRepository patientRepository;

	private final TriageRuleEngine triageRuleEngine;

	/**
	 * Saves a summary. The rules run again here, so the stored risk level never depends
	 * on a value sent by the client.
	 */
	@Transactional
	public VisitSummaryDto save(Long patientId, SymptomReport report) {
		TriageResult result = triageRuleEngine.evaluate(report);
		if (!result.complete()) {
			throw new IllegalArgumentException("Some details are still missing, so the summary can't be saved yet");
		}
		VisitSummaryDto summary = VisitSummaryFactory.create(report, result);

		VisitSummary entity = new VisitSummary();
		entity.setPatient(patientRepository.getReferenceById(patientId));
		entity.setMainSymptoms(join(summary.mainSymptoms()));
		entity.setDuration(summary.duration());
		entity.setSeverity(summary.severity());
		entity.setAssociatedSymptoms(join(summary.associatedSymptoms()));
		entity.setTimeline(summary.timeline());
		entity.setContext(join(summary.context()));
		entity.setRiskLevel(summary.riskLevel());
		entity.setRiskReasons(join(summary.riskReasons()));
		entity.setRecommendation(summary.recommendation());
		return toDto(visitSummaryRepository.saveAndFlush(entity));
	}

	@Transactional(readOnly = true)
	public List<VisitSummaryDto> findAll(Long patientId) {
		return visitSummaryRepository.findByPatientIdOrderByCreatedAtDescIdDesc(patientId)
			.stream()
			.map(VisitSummaryService::toDto)
			.toList();
	}

	@Transactional
	public void delete(Long patientId, Long id) {
		VisitSummary summary = visitSummaryRepository.findByIdAndPatientId(id, patientId)
			.orElseThrow(() -> new EntityNotFoundException("Visit summary not found"));
		visitSummaryRepository.delete(summary);
	}

	private static VisitSummaryDto toDto(VisitSummary entity) {
		return new VisitSummaryDto(entity.getId(), entity.getCreatedAt(), split(entity.getMainSymptoms()),
				entity.getDuration(), entity.getSeverity(), split(entity.getAssociatedSymptoms()), entity.getTimeline(),
				split(entity.getContext()), entity.getRiskLevel(), split(entity.getRiskReasons()),
				entity.getRecommendation());
	}

	private static String join(List<String> values) {
		return String.join("\n", values.stream().map(value -> value.replaceAll("\\s+", " ").strip()).toList());
	}

	private static List<String> split(String value) {
		return value == null || value.isEmpty() ? List.of() : List.of(value.split("\n"));
	}

}
