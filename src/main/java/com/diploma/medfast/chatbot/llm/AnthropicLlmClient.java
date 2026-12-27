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
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

/**
 * Anthropic (Claude) implementation of {@link LlmClient}, using the Messages REST API.
 * This is the only class that knows about Anthropic's wire format. Created only when
 * chatbot.provider=anthropic (the default). Claude Haiku is fast and well suited to a
 * chat assistant.
 */
@Slf4j
@Component
@ConditionalOnProperty(name = "chatbot.provider", havingValue = "anthropic", matchIfMissing = true)
public class AnthropicLlmClient implements LlmClient {

	private static final String ANTHROPIC_VERSION = "2023-06-01";

	private final ChatbotProperties properties;

	private final RestClient restClient;

	public AnthropicLlmClient(ChatbotProperties properties) {
		this.properties = properties;
		SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
		factory.setConnectTimeout(Duration.ofSeconds(10));
		factory.setReadTimeout(Duration.ofSeconds(60));
		this.restClient = RestClient.builder().requestFactory(factory).build();
	}

	@Override
	public boolean isConfigured() {
		return properties.getAnthropicApiKey() != null && !properties.getAnthropicApiKey().isBlank();
	}

	@Override
	public String completeJson(String systemPrompt, List<ChatMessageDto> history, Map<String, Object> schema) {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("model", properties.getAnthropicModel());
		body.put("max_tokens", properties.getMaxTokens());
		body.put("system", systemPrompt);
		body.put("messages", history.stream().map(this::toMessage).toList());
		body.put("output_config", Map.of("effort", "low", "format", Map.of("type", "json_schema", "schema", schema)));

		JsonNode response = restClient.post()
			.uri(properties.getAnthropicBaseUrl() + "/messages")
			.header("x-api-key", properties.getAnthropicApiKey())
			.header("anthropic-version", ANTHROPIC_VERSION)
			.contentType(MediaType.APPLICATION_JSON)
			.body(body)
			.retrieve()
			.body(JsonNode.class);

		return extractText(response);
	}

	private Map<String, Object> toMessage(ChatMessageDto message) {
		String role = "assistant".equalsIgnoreCase(message.role()) ? "assistant" : "user";
		return Map.of("role", role, "content", message.content());
	}

	private String extractText(JsonNode response) {
		if (response == null) {
			return null;
		}
		JsonNode content = response.path("content");
		StringBuilder builder = new StringBuilder();
		for (JsonNode block : content) {
			if ("text".equals(block.path("type").asString())) {
				builder.append(block.path("text").asString(""));
			}
		}
		String text = builder.toString().trim();
		return text.isEmpty() ? null : text;
	}

}
