package com.diploma.medfast.patient.service;

import com.diploma.medfast.address.model.Address;
import com.diploma.medfast.patient.dto.PatientCreateDto;
import com.diploma.medfast.patient.dto.PatientResponseDto;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.registration.dto.PersonDto;
import com.diploma.medfast.user.model.User;
import jakarta.validation.Valid;

import java.util.List;

public interface PatientService {

	PatientResponseDto create(PatientCreateDto patientCreateDto);

	PatientResponseDto getPatientById(Long id);

	List<PatientResponseDto> getAllPatients();

	Patient getPatientByUserId(Long id);

	Patient createPatientProfile(User patientUser, Address address, @Valid PersonDto person);

	Patient getById(Long id);

	Patient getCurrentPatient();

	Patient getPatientByEmail(String email);

	Long findIdByUserId(Long userId);

}
