package com.diploma.medfast.appointment.service;

import com.diploma.medfast.appointment.dto.AppointmentCreateDto;
import com.diploma.medfast.appointment.dto.AppointmentListItemDto;
import com.diploma.medfast.appointment.dto.AppointmentUpdateDto;
import com.diploma.medfast.appointment.dto.DoctorAppointmentItemDto;
import com.diploma.medfast.appointment.model.Appointment;
import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.auth.core.CustomUserDetails;
import com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts;
import java.time.LocalDate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AppointmentService {

	Long create(AppointmentCreateDto dto);

	Page<AppointmentListItemDto> getForPatient(Long patientId, Pageable pageable);

	Page<DoctorAppointmentItemDto> getForDoctor(Long doctorId, Pageable pageable);

	void confirm(Long appointmentId);

	Appointment getConfirmed(Long appointmentId);

	AppointmentStatusCounts getAllStatusStatistics(LocalDate start, LocalDate end);

	AppointmentStatusCounts getStatusStatisticsByType(LocalDate start, LocalDate end, AppointmentType type);

	Appointment findAppointment(Long appointmentId);

	void cancelAppointment(Long appointmentId);

	void changeStatus(Long appointmentId, AppointmentStatus target);

	Long update(AppointmentUpdateDto dto, Long id);

	boolean existsByPatientIdDoctorIdAndStatus(Long patientId, Long doctorId, AppointmentStatus status);

	boolean isOwner(Long appointmentId, Long patientId);

	boolean isOwnerExtended(Long appointmentId, CustomUserDetails principal);

}
