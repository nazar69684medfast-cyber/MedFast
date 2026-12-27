package com.diploma.medfast.chatbot.llm;

import com.diploma.medfast.chatbot.dto.ChatMessageDto;
import java.util.List;
import java.util.Map;

/**
 * Abstraction over the LLM provider. The rest of the chatbot code depends only on this
 * interface, so switching providers (Gemini, Claude, OpenAI, ...) means writing one new
 * implementation and changing nothing else.
 */
public interface LlmClient {

	/**
	 * Generate a JSON reply that follows the given JSON schema, from a system prompt and
	 * the conversation so far.
	 */
	String completeJson(String systemPrompt, List<ChatMessageDto> history, Map<String, Object> schema);

	/**
	 * Whether a provider key is configured.
	 */
	boolean isConfigured();

}
