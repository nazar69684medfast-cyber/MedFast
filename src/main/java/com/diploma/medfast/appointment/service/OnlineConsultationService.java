package com.diploma.medfast.appointment.service;

import com.diploma.medfast.appointment.dto.CreateOnlineConsultationRequest;
import com.diploma.medfast.appointment.dto.OnlineConsultationDetails;
import com.diploma.medfast.appointment.dto.UpdateOnlineConsultationRequest;
import com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts;
import java.time.LocalDate;

public interface OnlineConsultationService {

	OnlineConsultationDetails getDetails(Long consultationId);

	void create(CreateOnlineConsultationRequest createOnlineConsultationRequest);

	void deleteById(Long consultationId);

	void update(UpdateOnlineConsultationRequest updateOnlineConsultationRequest);

	AppointmentStatusCounts getStatusStatisticsByClinic(Long clinicId, LocalDate startDate, LocalDate endDate);

	AppointmentStatusCounts getStatusStatisticsByDoctor(Long doctorId, LocalDate start, LocalDate end);

}
