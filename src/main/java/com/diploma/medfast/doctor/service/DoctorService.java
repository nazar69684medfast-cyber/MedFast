package com.diploma.medfast.doctor.service;

import com.diploma.medfast.doctor.dto.DoctorClinicAssignmentRequestDto;
import com.diploma.medfast.doctor.dto.DoctorResponseDto;
import com.diploma.medfast.doctor.dto.DoctorSearchDto;
import com.diploma.medfast.doctor.dto.DoctorUpdateDto;
import com.diploma.medfast.doctor.dto.DoctorSearchResponseDto;
import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.registration.dto.DoctorRegistrationRequestDto;
import com.diploma.medfast.user.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface DoctorService {

	Doctor createProfile(User user, DoctorRegistrationRequestDto dto);

	Page<DoctorSearchResponseDto> search(DoctorSearchDto searchDto, Pageable pageable);

	DoctorResponseDto setClinics(Long id, DoctorClinicAssignmentRequestDto dto);

	DoctorResponseDto getById(Long id);

	List<DoctorResponseDto> getAll();

	DoctorResponseDto update(Long id, DoctorUpdateDto dto);

	void delete(Long id);

	Doctor findDoctorById(Long id);

	Doctor getCurrentDoctor();

	Long findIdByUserId(Long userId);

}
