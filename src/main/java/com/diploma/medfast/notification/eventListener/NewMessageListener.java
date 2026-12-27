package com.diploma.medfast.notification.eventListener;

import com.diploma.medfast.notification.eventListener.eventModel.NewMessageEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class NewMessageListener {

	private final NotificationCreator notificationCreator;

	@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
	public void onNewMessage(NewMessageEvent e) {
		notificationCreator.handleNewMessage(e);
	}

}
