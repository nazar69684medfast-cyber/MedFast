package com.diploma.medfast.chatbot.summary;

import com.diploma.medfast.chatbot.triage.RiskLevel;
import com.diploma.medfast.patient.model.Patient;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

/**
 * A summary the patient chose to save. List values are stored one per line.
 */
@Getter
@Setter
@Entity
@Table(name = "visit_summaries")
public class VisitSummary {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "patient_id", nullable = false)
	private Patient patient;

	@Column(name = "main_symptoms", nullable = false)
	private String mainSymptoms;

	@Column(name = "duration")
	private String duration;

	@Column(name = "severity")
	private String severity;

	@Column(name = "associated_symptoms")
	private String associatedSymptoms;

	@Column(name = "timeline")
	private String timeline;

	@Column(name = "context")
	private String context;

	@Enumerated(EnumType.STRING)
	@Column(name = "risk_level", nullable = false)
	private RiskLevel riskLevel;

	@Column(name = "risk_reasons", nullable = false)
	private String riskReasons;

	@Column(name = "recommendation", nullable = false)
	private String recommendation;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private LocalDateTime createdAt;

}
