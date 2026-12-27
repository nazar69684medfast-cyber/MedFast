package com.diploma.medfast.appointment.mapper;

import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.clinic.model.Clinic;
import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.service.model.ProvidedService;
import com.diploma.medfast.specialization.model.Specialization;
import com.diploma.medfast.appointment.dto.DoctorForVisitResponseDto;
import com.diploma.medfast.appointment.dto.VisitCreateDto;
import com.diploma.medfast.appointment.model.Visit;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.time.LocalDate;
import java.time.LocalTime;

@Mapper(componentModel = "spring",
		imports = { LocalDate.class, LocalTime.class, AppointmentStatus.class, AppointmentType.class })
public interface VisitMapper {

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "diagnosis", source = "dto.diagnosis")
	@Mapping(target = "symptoms", source = "dto.symptoms")
	@Mapping(target = "medicalReport", source = "dto.medicalReport")
	@Mapping(target = "patient", source = "patient")
	@Mapping(target = "doctor", source = "doctor")
	@Mapping(target = "providedService", source = "service")
	@Mapping(target = "clinic", source = "clinic")
	@Mapping(target = "date", expression = "java(LocalDate.now())")
	@Mapping(target = "time", expression = "java(LocalTime.now())")
	@Mapping(target = "status", expression = "java(AppointmentStatus.COMPLETED)")
	@Mapping(target = "type", expression = "java(AppointmentType.VISIT)")
	@Mapping(target = "referral", ignore = true)
	@Mapping(target = "createdAt", ignore = true)
	@Mapping(target = "updatedAt", ignore = true)
	@Mapping(target = "notifications", ignore = true)
	Visit toEntity(VisitCreateDto dto, Patient patient, Doctor doctor, ProvidedService service, Clinic clinic);

	@Mapping(source = "user.firstName", target = "firstName")
	@Mapping(source = "user.lastName", target = "lastName")
	@Mapping(source = "specializations", target = "specializations")
	DoctorForVisitResponseDto toDoctorForVisitDto(Doctor doctor);

	default String map(Specialization specialization) {
		return specialization.getName();
	}

}
