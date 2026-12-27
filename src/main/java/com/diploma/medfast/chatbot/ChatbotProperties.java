package com.diploma.medfast.chatbot;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration for the AI assistant's LLM provider. Values come from the environment
 * (see application.yml). The API key is optional so the app still boots without it; the
 * assistant simply reports it is not connected.
 */
@Data
@Component
@ConfigurationProperties(prefix = "chatbot")
public class ChatbotProperties {

	/**
	 * Active LLM provider: "anthropic" (Claude, default) or "gemini". Only the matching
	 * client bean is created, so the unused provider needs no key.
	 */
	private String provider = "anthropic";

	/** Shared max output tokens per reply. */
	private int maxTokens = 4096;

	// --- Anthropic (Claude) ---

	private String anthropicApiKey = "";

	private String anthropicModel = "claude-haiku-5-5";

	private String anthropicBaseUrl = "https://api.anthropic.com/v1";

	// --- Google Gemini ---

	private String apiKey = "";

	private String model = "gemini-3.5-flash-lite";

	private String baseUrl = "https://generativelanguage.googleapis.com/v1beta";

	/**
	 * Thinking level. gemini-3.5-flash-lite supports "minimal" (fast chat, near instant).
	 * The heavier thinking models (e.g. gemini-3.8-flash) accept only low/medium/high and
	 * reject "minimal"; if that happens the client retries once without this setting.
	 * Blank disables the setting entirely.
	 */
	private String thinkingLevel = "minimal";

}
