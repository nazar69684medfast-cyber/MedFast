package com.diploma.medfast.chatbot.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

@Schema(description = "Request carrying the full conversation history")
public record ChatRequestDto(

		@NotEmpty(message = "Messages are required") @Valid List<ChatMessageDto> messages) {
}
