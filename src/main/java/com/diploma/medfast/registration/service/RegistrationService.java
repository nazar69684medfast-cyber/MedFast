package com.diploma.medfast.registration.service;

import com.diploma.medfast.registration.dto.DoctorRegistrationRequestDto;
import com.diploma.medfast.registration.dto.PatientRegistrationRequestDto;

public interface RegistrationService {

	void registerPatient(PatientRegistrationRequestDto request);

	void registerDoctor(DoctorRegistrationRequestDto request);

}
