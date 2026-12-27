package com.diploma.medfast.webhook.service;

import com.diploma.medfast.webhook.dto.WebhookProcessingDto;

import com.stripe.model.Event;

public interface WebhookService {

	WebhookProcessingDto processEvent(Event event);

}
