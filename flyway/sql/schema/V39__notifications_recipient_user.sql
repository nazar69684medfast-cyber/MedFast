-- Generalize notification recipients from patients only to any user account
-- (patients and doctors), so doctor notifications and chat-message
-- notifications become possible. Existing rows are backfilled from the patient's
-- linked user, and patient_id is relaxed to nullable for non-patient recipients.

ALTER TABLE notifications
    ADD COLUMN user_id BIGINT;

UPDATE notifications n
SET user_id = p.user_id
FROM patients p
WHERE n.patient_id = p.id
  AND n.user_id IS NULL;

ALTER TABLE notifications
    ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE notifications
    ALTER COLUMN patient_id DROP NOT NULL;

ALTER TABLE notifications
    ADD CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
            REFERENCES users (id)
            ON DELETE CASCADE;
