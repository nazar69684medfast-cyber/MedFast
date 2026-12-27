package com.diploma.medfast.appointment.referral.mapper;

import com.diploma.medfast.appointment.referral.dto.ReferralCreateDto;
import com.diploma.medfast.appointment.referral.dto.ReferralResponseDto;
import com.diploma.medfast.appointment.referral.model.Referral;
import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.service.model.ProvidedService;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ReferralMapper {

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "patient", source = "patient")
	@Mapping(target = "service", source = "service")
	@Mapping(target = "doctor", source = "doctor")
	@Mapping(target = "expiresAt", source = "dto.expiresAt")
	@Mapping(target = "appointmentType", source = "dto.appointmentType")
	@Mapping(target = "status", constant = "ACTIVE")
	Referral toEntity(ReferralCreateDto dto, Patient patient, Doctor doctor, ProvidedService service);

	@Mapping(target = "serviceId", source = "service.id")
	@Mapping(target = "serviceName", source = "service.name")
	@Mapping(target = "doctorName", expression = "java(referral.getDoctor().getUser().getFirstName() + \" \" "
			+ "+ referral.getDoctor().getUser().getLastName())")
	ReferralResponseDto toDto(Referral referral);

}
