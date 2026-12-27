package com.diploma.medfast.notification.eventListener.eventModel;

import com.diploma.medfast.notification.model.NotificationType;

public record StatusChangedEvent(NotificationType type, Long appointmentId, Long patientId) {
}
