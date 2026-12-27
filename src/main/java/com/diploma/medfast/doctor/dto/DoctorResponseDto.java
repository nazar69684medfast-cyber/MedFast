package com.diploma.medfast.doctor.dto;

import com.diploma.medfast.clinic.dto.ClinicBaseDto;
import com.diploma.medfast.specialization.dto.SpecializationBaseDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

import java.util.List;

@Builder
@Schema(description = "Represents returned doctor's details")
public record DoctorResponseDto(Long id, Long userId, String firstName, String lastName, String bio, String email,
		String licenseNumber, String phoneNumber, List<SpecializationBaseDto> specializations,
		List<ClinicBaseDto> clinics) {
}
