package com.diploma.medfast.registration.listener;

import com.diploma.medfast.email.mail.service.MailService;
import com.diploma.medfast.email.service.EmailVerificationTokenService;
import com.diploma.medfast.registration.event.DoctorRegisteredEvent;
import com.diploma.medfast.user.model.User;
import com.diploma.medfast.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class DoctorRegisteredListener {

	private final UserService userService;

	private final EmailVerificationTokenService tokenService;

	private final MailService mailService;

	@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
	public void handle(DoctorRegisteredEvent event) {
		User user = userService.findById(event.userId());
		String rawToken = tokenService.createDoctorWelcomeToken(user);

		mailService.sendDoctorWelcomeEmail(user.getEmail(), event.tempPassword(), rawToken);
	}

}
