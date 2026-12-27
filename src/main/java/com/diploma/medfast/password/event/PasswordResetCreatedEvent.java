package com.diploma.medfast.password.event;

import com.diploma.medfast.email.model.EmailTokenType;
import com.diploma.medfast.user.model.User;

public record PasswordResetCreatedEvent(User user, EmailTokenType type, String code, String rawToken) {
}
