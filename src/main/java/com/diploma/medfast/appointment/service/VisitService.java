package com.diploma.medfast.appointment.service;

import com.diploma.medfast.appointment.dto.VisitCreateDto;
import com.diploma.medfast.appointment.dto.VisitListItemDto;
import com.diploma.medfast.appointment.model.VisitType;
import com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts;
import java.time.LocalDate;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;

public interface VisitService {

	Long create(Long patientId, VisitCreateDto dto);

	Slice<VisitListItemDto> findAllForPatient(VisitType type, Pageable pageable);

	AppointmentStatusCounts getStatusStatisticsByClinic(Long clinicId, LocalDate startDate, LocalDate endDate);

	AppointmentStatusCounts getStatusStatisticsByDoctor(Long doctorId, LocalDate start, LocalDate end);

}
