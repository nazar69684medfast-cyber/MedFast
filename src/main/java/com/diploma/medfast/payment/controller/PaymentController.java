package com.diploma.medfast.payment.controller;

import com.stripe.exception.StripeException;
import com.diploma.medfast.auth.core.CustomUserDetails;
import com.diploma.medfast.constants.ApiPaths;
import com.diploma.medfast.payment.dto.PaymentRequestDto;
import com.diploma.medfast.payment.service.PaymentService;
import com.diploma.medfast.wrapper.ResponseWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPaths.PAYMENT_ENDPOINT)
@RequiredArgsConstructor
@Tag(name = "Payment", description = "Endpoints for processing payments via Stripe")
public class PaymentController {

	private final PaymentService paymentService;

	@Operation(summary = "Create checkout session",
			description = "Creates a Stripe Checkout Session for the selected service and returns a URL to "
					+ "Stripe's hosted payment page. A patient always pays for their own account (patientId is "
					+ "taken from the token); an admin may pay on behalf of a patient via the request body.")
	@PreAuthorize("hasAnyRole('ADMIN', 'PATIENT')")
	@PostMapping("/checkout")
	public ResponseWrapper<String> createCheckoutSession(@AuthenticationPrincipal CustomUserDetails user,
			@RequestBody PaymentRequestDto requestDto) throws StripeException {
		// A patient can only pay for themselves: ignore any patientId in the body and
		// use the one from the authenticated principal. Admins keep the body value.
		Long patientId = user.getPatientId() != null ? user.getPatientId() : requestDto.patientId();
		PaymentRequestDto effectiveRequest = PaymentRequestDto.builder()
			.serviceId(requestDto.serviceId())
			.patientId(patientId)
			.currency(requestDto.currency())
			.build();

		String paymentUrl = paymentService.createCheckoutSession(effectiveRequest);
		return ResponseWrapper.ok(paymentUrl);
	}

}
