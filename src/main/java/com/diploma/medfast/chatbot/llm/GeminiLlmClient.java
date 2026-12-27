package com.diploma.medfast.chatbot.llm;

import com.diploma.medfast.chatbot.ChatbotProperties;
import com.diploma.medfast.chatbot.dto.ChatMessageDto;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

/**
 * Google Gemini implementation of {@link LlmClient}, using the free-tier generateContent
 * REST API. This is the only class that knows about Gemini's wire format. Created only
 * when chatbot.provider=gemini.
 */
@Slf4j
@Component
@ConditionalOnProperty(name = "chatbot.provider", havingValue = "gemini")
public class GeminiLlmClient implements LlmClient {

	private final ChatbotProperties properties;

	private final RestClient restClient;

	public GeminiLlmClient(ChatbotProperties properties) {
		this.properties = properties;
		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(Duration.ofSeconds(10));
		factory.setReadTimeout(Duration.ofSeconds(60));
		this.restClient = RestClient.builder().requestFactory(factory).build();
	}

	@Override
	public boolean isConfigured() {
		return properties.getApiKey() != null && !properties.getApiKey().isBlank();
	}

	@Override
	public String completeJson(String systemPrompt, List<ChatMessageDto> history, Map<String, Object> schema) {
		List<Map<String, Object>> contents = history.stream().map(this::toContent).toList();
		try {
			return call(systemPrompt, contents, schema, true);
		}
		catch (HttpClientErrorException.BadRequest exception) {
			// If the model rejects the thinking config (e.g. an unexpected field),
			// retry once without it so the assistant still answers.
			log.warn("Gemini request failed ({}); retrying without thinkingConfig", exception.getStatusCode());
			return call(systemPrompt, contents, schema, false);
		}
		catch (HttpServerErrorException.ServiceUnavailable exception) {
			// The free tier is sometimes briefly overloaded; one short retry usually
			// succeeds.
			log.warn("Gemini is overloaded; retrying once");
			pause();
			return call(systemPrompt, contents, schema, true);
		}
	}

	private void pause() {
		try {
			Thread.sleep(Duration.ofSeconds(1));
		}
		catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
		}
	}

	private String call(String systemPrompt, List<Map<String, Object>> contents, Map<String, Object> schema,
			boolean withThinking) {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("system_instruction", Map.of("parts", List.of(Map.of("text", systemPrompt))));
		body.put("contents", contents);
		Map<String, Object> generationConfig = new LinkedHashMap<>();
		generationConfig.put("responseMimeType", "application/json");
		generationConfig.put("responseJsonSchema", schema);
		if (withThinking && properties.getThinkingLevel() != null && !properties.getThinkingLevel().isBlank()) {
			generationConfig.put("thinkingConfig", Map.of("thinkingLevel", properties.getThinkingLevel()));
		}
		body.put("generationConfig", generationConfig);

		JsonNode response = restClient.post()
			.uri(properties.getBaseUrl() + "/models/{model}:generateContent?key={key}", properties.getModel(),
					properties.getApiKey())
			.contentType(MediaType.APPLICATION_JSON)
			.body(body)
			.retrieve()
			.body(JsonNode.class);

		return extractText(response);
	}

	private Map<String, Object> toContent(ChatMessageDto message) {
		String role = "assistant".equalsIgnoreCase(message.role()) ? "model" : "user";
		return Map.of("role", role, "parts", List.of(Map.of("text", message.content())));
	}

	private String extractText(JsonNode response) {
		if (response == null) {
			return null;
		}
		JsonNode parts = response.path("candidates").path(0).path("content").path("parts");
		StringBuilder builder = new StringBuilder();
		for (JsonNode part : parts) {
			builder.append(part.path("text").asString(""));
		}
		String text = builder.toString().trim();
		return text.isEmpty() ? null : text;
	}

}
