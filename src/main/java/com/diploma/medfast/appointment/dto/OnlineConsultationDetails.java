package com.diploma.medfast.appointment.dto;

import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record OnlineConsultationDetails(Long id, Long patientId, Long doctorId, LocalDate date, LocalTime time,
		AppointmentStatus status, AppointmentType type, LocalDateTime updatedAt, String meetingLink) {
}
