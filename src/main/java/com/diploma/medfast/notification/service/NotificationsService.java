package com.diploma.medfast.notification.service;

import com.diploma.medfast.notification.dto.NotificationDetailsDto;
import com.diploma.medfast.notification.dto.NotificationDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationsService {

	Page<NotificationDto> getUserNotifications(Long userId, Pageable pageable);

	NotificationDetailsDto getNotificationDetails(Long notificationId);

	void markAsRead(Long notificationId, Long userId);

	boolean isOwner(Long notificationId, Long userId);

}
