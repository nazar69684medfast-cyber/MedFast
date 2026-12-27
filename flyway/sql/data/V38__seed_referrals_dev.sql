-- Seed a few ACTIVE referrals so the patient booking flow is demoable.
-- Patients: 1 = Jane Doe, 2 = John Smith.
-- Doctors:  1 = Gregory House, 2 = John Watson.
-- Services: 1 = General Checkup, 2 = Complex Diagnosis, 3 = Quick Consultation.
INSERT INTO referrals (patient_id, issued_by, service_id, appointment_type, expires_at, status)
VALUES (1, 1, 2, 'VISIT', CURRENT_DATE + INTERVAL '30 day', 'ACTIVE'),
       (1, 2, 1, 'ONLINE', CURRENT_DATE + INTERVAL '30 day', 'ACTIVE'),
       (2, 1, 2, 'VISIT', CURRENT_DATE + INTERVAL '30 day', 'ACTIVE');
