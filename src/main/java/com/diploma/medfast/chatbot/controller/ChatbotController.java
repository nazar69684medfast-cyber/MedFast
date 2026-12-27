package com.diploma.medfast.chatbot.controller;

import com.diploma.medfast.auth.core.CustomUserDetails;
import com.diploma.medfast.chatbot.dto.ChatRequestDto;
import com.diploma.medfast.chatbot.dto.ChatResponseDto;
import com.diploma.medfast.chatbot.service.ChatbotService;
import com.diploma.medfast.constants.ApiPaths;
import com.diploma.medfast.wrapper.ResponseWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPaths.CHATBOT_ENDPOINT)
@RequiredArgsConstructor
@Tag(name = "Chatbot", description = "AI assistant endpoints")
public class ChatbotController {

	private final ChatbotService chatbotService;

	@Operation(summary = "Send the conversation history and get the assistant's reply")
	@PostMapping("/message")
	public ResponseWrapper<ChatResponseDto> message(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody ChatRequestDto request) {
		return ResponseWrapper.ok(chatbotService.reply(request, userDetails.getRoleEnum()));
	}

}
