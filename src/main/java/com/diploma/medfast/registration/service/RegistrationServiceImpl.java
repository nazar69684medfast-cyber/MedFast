package com.diploma.medfast.registration.service;

import com.diploma.medfast.address.model.Address;
import com.diploma.medfast.address.service.AddressService;
import com.diploma.medfast.doctor.service.DoctorService;
import com.diploma.medfast.patient.service.PatientService;
import com.diploma.medfast.registration.dto.DoctorRegistrationRequestDto;
import com.diploma.medfast.registration.dto.PatientRegistrationRequestDto;
import com.diploma.medfast.registration.event.DoctorRegisteredEvent;
import com.diploma.medfast.registration.event.PatientRegisteredEvent;
import com.diploma.medfast.registration.util.RandomPasswordGenerator;
import com.diploma.medfast.user.model.User;
import com.diploma.medfast.user.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@AllArgsConstructor
public class RegistrationServiceImpl implements RegistrationService {

	private final UserService userService;

	private final AddressService addressService;

	private final PatientService patientService;

	private final DoctorService doctorService;

	private final ApplicationEventPublisher eventPublisher;

	private final static int TEMPORARY_PASSWORD_LENGTH = 8;

	@Override
	@Transactional
	public void registerPatient(PatientRegistrationRequestDto request) {

		User patientUser = userService.createPatient(request.getPerson());

		Address address = addressService.create(request.getAddress());

		patientService.createPatientProfile(patientUser, address, request.getPerson());

		eventPublisher.publishEvent(new PatientRegisteredEvent(patientUser.getId()));

	}

	@Override
	@Transactional
	public void registerDoctor(DoctorRegistrationRequestDto request) {
		String tempPassword = RandomPasswordGenerator.generate(TEMPORARY_PASSWORD_LENGTH);

		User user = userService.createDoctor(request, tempPassword);

		doctorService.createProfile(user, request);

		eventPublisher.publishEvent(new DoctorRegisteredEvent(user.getId(), tempPassword));
	}

}
