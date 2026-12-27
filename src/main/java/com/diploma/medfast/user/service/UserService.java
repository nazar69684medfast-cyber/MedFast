package com.diploma.medfast.user.service;

import com.diploma.medfast.registration.dto.DoctorRegistrationRequestDto;
import com.diploma.medfast.registration.dto.PersonDto;
import com.diploma.medfast.user.dto.UserResponseDto;
import com.diploma.medfast.user.dto.UserUpdateRequestDto;
import com.diploma.medfast.user.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Optional;

public interface UserService {

	User findById(Long id);

	User createPatient(PersonDto personDto);

	User createDoctor(DoctorRegistrationRequestDto doctorRegistrationDto, String tempPassword);

	Optional<User> findByEmail(String email);

	User findByUsername(String username);

	UserResponseDto getById(Long id);

	Page<UserResponseDto> getAll(Pageable pageable);

	UserResponseDto updateUser(Long id, UserUpdateRequestDto dto);

}
