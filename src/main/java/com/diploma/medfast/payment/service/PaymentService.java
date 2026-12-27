package com.diploma.medfast.payment.service;

import com.stripe.exception.StripeException;
import com.diploma.medfast.payment.dto.PaymentRequestDto;

public interface PaymentService {

	String createCheckoutSession(PaymentRequestDto requestDto) throws StripeException;

}
