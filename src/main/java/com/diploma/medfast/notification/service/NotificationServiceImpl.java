package com.diploma.medfast.notification.service;

import com.diploma.medfast.notification.dto.NotificationDetailsDto;
import com.diploma.medfast.notification.dto.NotificationDto;
import com.diploma.medfast.notification.mapper.NotificationMapper;
import com.diploma.medfast.notification.model.Notification;
import com.diploma.medfast.notification.model.NotificationStatus;
import com.diploma.medfast.notification.repository.NotificationRepository;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@AllArgsConstructor
public class NotificationServiceImpl implements NotificationsService {

	private final NotificationRepository notificationRepository;

	private final NotificationMapper notificationMapper;

	@Override
	@Transactional(readOnly = true)
	public Page<NotificationDto> getUserNotifications(Long userId, Pageable pageable) {
		Page<Notification> page = notificationRepository.findByUserId(userId, pageable);

		return page.map(notificationMapper::toDto);
	}

	@Override
	@Transactional(readOnly = true)
	public NotificationDetailsDto getNotificationDetails(Long notificationId) {
		Notification notification = notificationRepository.findById(notificationId)
			.orElseThrow(() -> new IllegalArgumentException("Notification not found"));

		return notificationMapper.toDetailsDto(notification);
	}

	@Override
	@Transactional
	public void markAsRead(Long notificationId, Long userId) {

		Notification notification = notificationRepository.findById(notificationId)
			.orElseThrow(() -> new IllegalArgumentException("Notification not found"));
		if (!notification.getUser().getId().equals(userId)) {
			throw new AccessDeniedException("Not allowed to modify this notification");
		}

		notification.setStatus(NotificationStatus.READ);
		notificationRepository.save(notification);
	}

	@Override
	@Transactional(readOnly = true)
	public boolean isOwner(Long notificationId, Long userId) {
		return notificationRepository.findById(notificationId)
			.map(notification -> notification.getUser().getId().equals(userId))
			.orElse(false);
	}

}
