package com.diploma.medfast.feedback.doctor.mapper;

import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.feedback.doctor.dto.DoctorFeedbackCreateDto;
import com.diploma.medfast.feedback.doctor.dto.DoctorFeedbackDto;
import com.diploma.medfast.feedback.doctor.model.DoctorFeedback;
import com.diploma.medfast.patient.model.Patient;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface DoctorFeedbackMapper {

	@Mapping(target = "patientId", source = "patient.id")
	@Mapping(target = "doctorId", source = "doctor.id")
	DoctorFeedbackDto toDto(DoctorFeedback entity);

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "createdAt", ignore = true)
	DoctorFeedback toEntity(DoctorFeedbackCreateDto dto, Doctor doctor, Patient patient);

}
