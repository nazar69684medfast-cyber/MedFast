package com.diploma.medfast.notification.eventListener;

import com.diploma.medfast.appointment.service.AppointmentService;
import com.diploma.medfast.notification.eventListener.eventModel.NewMessageEvent;
import com.diploma.medfast.notification.eventListener.eventModel.StatusChangedEvent;
import com.diploma.medfast.notification.model.Notification;
import com.diploma.medfast.notification.model.NotificationStatus;
import com.diploma.medfast.notification.model.NotificationType;
import com.diploma.medfast.notification.repository.NotificationRepository;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.patient.service.PatientService;
import com.diploma.medfast.user.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
@AllArgsConstructor
public class NotificationCreator {

	private final NotificationRepository notificationRepository;

	private final PatientService patientService;

	private final AppointmentService appointmentService;

	private final UserService userService;

	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void handle(StatusChangedEvent e) {
		Patient patient = patientService.getById(e.patientId());

		Notification notification = new Notification();
		notification.setUser(patient.getUser());
		notification.setPatient(patient);
		notification.setAppointment(appointmentService.findAppointment(e.appointmentId()));
		notification.setType(e.type());
		notification.setStatus(NotificationStatus.UNREAD);

		notificationRepository.save(notification);
	}

	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void handleNewMessage(NewMessageEvent e) {
		// One unread "new message" notification per recipient until it is read,
		// so a burst of chat messages does not flood the bell.
		boolean hasUnread = notificationRepository.existsByUserIdAndTypeAndStatus(e.recipientUserId(),
				NotificationType.NEW_MESSAGE, NotificationStatus.UNREAD);
		if (hasUnread) {
			return;
		}

		Notification notification = new Notification();
		notification.setUser(userService.findById(e.recipientUserId()));
		notification.setType(NotificationType.NEW_MESSAGE);
		notification.setStatus(NotificationStatus.UNREAD);

		notificationRepository.save(notification);
	}

}
