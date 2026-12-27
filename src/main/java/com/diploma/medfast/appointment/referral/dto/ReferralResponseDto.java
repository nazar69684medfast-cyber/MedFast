package com.diploma.medfast.appointment.referral.dto;

import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.appointment.referral.model.ReferralStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;

@Schema(description = "Referral response")
public record ReferralResponseDto(Long id, Long serviceId, String serviceName, AppointmentType appointmentType,
		String doctorName, LocalDate expiresAt, ReferralStatus status) {
}
