CREATE TABLE visit_summaries
(
    id                  bigserial PRIMARY KEY,
    patient_id          bigint      NOT NULL,
    main_symptoms       text        NOT NULL,
    duration            text,
    severity            text,
    associated_symptoms text,
    timeline            text,
    context             text,
    risk_level          varchar(20) NOT NULL CHECK (risk_level IN ('LOW', 'MEDIUM', 'URGENT')),
    risk_reasons        text        NOT NULL,
    recommendation      text        NOT NULL,
    created_at          TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_visit_summaries_patient
        FOREIGN KEY (patient_id) REFERENCES patients (id) ON DELETE CASCADE
);

CREATE INDEX idx_visit_summaries_patient ON visit_summaries (patient_id, created_at DESC);
