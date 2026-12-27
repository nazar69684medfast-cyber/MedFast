package com.diploma.medfast.appointment.dto;

import com.diploma.medfast.appointment.model.AppointmentStatus;

import java.time.LocalDate;

public record TestHistoryRow(Long testId, LocalDate date, AppointmentStatus status) {
}
