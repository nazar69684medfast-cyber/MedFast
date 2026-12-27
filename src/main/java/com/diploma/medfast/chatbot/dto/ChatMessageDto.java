package com.diploma.medfast.chatbot.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "A single message in the conversation history")
public record ChatMessageDto(

		@NotBlank(message = "Message role is required") @Schema(
				description = "Who sent the message: user or assistant") String role,

		@NotBlank(message = "Message content is required") String content) {
}
