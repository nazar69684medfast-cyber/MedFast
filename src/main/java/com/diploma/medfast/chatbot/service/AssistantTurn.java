package com.diploma.medfast.chatbot.service;

import com.diploma.medfast.chatbot.triage.SymptomReport;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * What the LLM returns for each message: how it understood the request, plus the data it
 * extracted. {@code workflow} is the name of a navigation workflow, or NONE.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
record AssistantTurn(AssistantIntent intent, String reply, String workflow, SymptomReport symptoms) {
}
