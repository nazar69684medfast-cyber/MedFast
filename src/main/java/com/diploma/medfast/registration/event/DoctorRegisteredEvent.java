package com.diploma.medfast.registration.event;

public record DoctorRegisteredEvent(Long userId, String tempPassword) {
}
