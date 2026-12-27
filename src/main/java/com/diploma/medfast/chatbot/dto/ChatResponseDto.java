package com.diploma.medfast.chatbot.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "The assistant's reply")
public record ChatResponseDto(

		String reply,

		@Schema(description = "Set when the message is about symptoms or a visit summary") AssessmentDto assessment,

		@Schema(description = "Set when the message matched an application workflow") WorkflowDto workflow) {

	public static ChatResponseDto text(String reply) {
		return new ChatResponseDto(reply, null, null);
	}

}
