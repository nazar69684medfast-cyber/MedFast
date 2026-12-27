package com.diploma.medfast.appointment.dto;

import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.time.LocalTime;

@Schema(description = "Summary of an appointment in a patient's appointment list")
public record AppointmentListItemDto(Long id, AppointmentType type, AppointmentStatus status, LocalDate date,
		LocalTime time) {
}
