package com.diploma.medfast.notification.dto;

import com.diploma.medfast.notification.model.NotificationStatus;
import com.diploma.medfast.notification.model.NotificationType;
import java.time.Instant;

public record NotificationDetailsDto(Long id, Long appointmentId, NotificationType type, NotificationStatus status,
		Instant createdAt) {
}
