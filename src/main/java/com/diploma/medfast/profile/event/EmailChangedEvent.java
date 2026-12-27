package com.diploma.medfast.profile.event;

public record EmailChangedEvent(Long userId, String newEmail) {
}
