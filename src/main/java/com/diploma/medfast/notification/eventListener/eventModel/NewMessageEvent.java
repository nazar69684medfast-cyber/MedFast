package com.diploma.medfast.notification.eventListener.eventModel;

/**
 * Raised when a chat message is sent, so the recipient gets a NEW_MESSAGE notification.
 * recipientUserId is the user id of the other chat participant.
 */
public record NewMessageEvent(Long recipientUserId) {
}
