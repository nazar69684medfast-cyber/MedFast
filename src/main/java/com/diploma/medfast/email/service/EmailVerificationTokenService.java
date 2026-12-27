package com.diploma.medfast.email.service;

import com.diploma.medfast.email.model.EmailTokenType;
import com.diploma.medfast.email.model.EmailVerificationToken;
import com.diploma.medfast.user.model.User;

public interface EmailVerificationTokenService {

	String createForPatient(User user);

	String resendForPatient(Long userId);

	String createDoctorWelcomeToken(User user);

	void verify(String rawToken);

	EmailVerificationToken validateToken(String rawToken, EmailTokenType expectedType);

	void deleteToken(EmailVerificationToken token);

	EmailVerificationToken getLatestResetToken(String email, EmailTokenType type);

	EmailVerificationToken createToken(User user, String code);

	EmailVerificationToken updateToken(EmailVerificationToken token);

}
