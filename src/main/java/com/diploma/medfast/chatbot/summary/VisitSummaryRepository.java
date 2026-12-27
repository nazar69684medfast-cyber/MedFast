package com.diploma.medfast.chatbot.summary;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VisitSummaryRepository extends JpaRepository<VisitSummary, Long> {

	List<VisitSummary> findByPatientIdOrderByCreatedAtDescIdDesc(Long patientId);

	Optional<VisitSummary> findByIdAndPatientId(Long id, Long patientId);

}
