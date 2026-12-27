package com.diploma.medfast.notification.repository;

import com.diploma.medfast.notification.model.Notification;
import com.diploma.medfast.notification.model.NotificationStatus;
import com.diploma.medfast.notification.model.NotificationType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

	Page<Notification> findByUserId(Long userId, Pageable pageable);

	boolean existsByUserIdAndTypeAndStatus(Long userId, NotificationType type, NotificationStatus status);

}
