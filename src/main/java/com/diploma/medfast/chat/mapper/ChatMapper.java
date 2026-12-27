package com.diploma.medfast.chat.mapper;

import com.diploma.medfast.chat.dto.ChatResponseDto;
import com.diploma.medfast.chat.message.dto.MessageResponseDto;
import com.diploma.medfast.chat.message.model.Message;
import com.diploma.medfast.chat.model.Chat;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ChatMapper {

	ChatResponseDto toChatResponse(Chat chat);

	MessageResponseDto toMessageResponse(Message message);

}
