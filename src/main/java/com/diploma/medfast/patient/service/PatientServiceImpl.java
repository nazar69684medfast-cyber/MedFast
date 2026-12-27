package com.diploma.medfast.patient.service;

import com.diploma.medfast.address.model.Address;
import com.diploma.medfast.address.repository.AddressRepository;
import com.diploma.medfast.patient.dto.PatientCreateDto;
import com.diploma.medfast.patient.dto.PatientResponseDto;
import com.diploma.medfast.patient.mapper.PatientMapper;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.patient.repository.PatientRepository;
import com.diploma.medfast.registration.dto.PersonDto;
import com.diploma.medfast.user.model.User;
import com.diploma.medfast.user.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientServiceImpl implements PatientService {

	private final PatientRepository patientRepository;

	private final AddressRepository addressRepository;

	private final UserRepository userRepository;

	private final PatientMapper patientMapper;

	@Override
	@Transactional
	public PatientResponseDto create(PatientCreateDto patientCreateDto) {
		if (userRepository.existsByEmail(patientCreateDto.user().email())) {
			throw new IllegalArgumentException("User with this email already exists");
		}

		User user = patientMapper.toUser(patientCreateDto);
		User savedUser = userRepository.save(user);

		Address address = patientMapper.toAddress(patientCreateDto.address());
		Address savedAddress = addressRepository.save(address);

		Patient patient = patientMapper.toEntity(patientCreateDto);
		patient.setAddress(savedAddress);
		patient.setUser(savedUser);

		Patient saved = patientRepository.save(patient);

		return patientMapper.toDto(saved);
	}

	@Override
	public PatientResponseDto getPatientById(Long id) {
		return patientMapper.toDto(findById(id));
	}

	@Override
	@Transactional(readOnly = true)
	public List<PatientResponseDto> getAllPatients() {
		return patientRepository.findAll().stream().map(patientMapper::toDto).toList();
	}

	@Override
	public Patient getById(Long id) {
		return patientRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Patient not found"));
	}

	@Override
	public Patient getCurrentPatient() {
		User currentUser = userRepository.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
			.orElseThrow(() -> new EntityNotFoundException("Authenticated user not found"));
		return getPatientByUserId(currentUser.getId());
	}

	@Override
	public Patient getPatientByUserId(Long userId) {
		return patientRepository.findByUserId((userId))
			.orElseThrow(() -> new IllegalArgumentException("Patient profile not found for user with ID: " + userId));
	}

	@Override
	public Patient getPatientByEmail(String email) {
		return patientRepository.findByEmail(email)
			.orElseThrow(() -> new IllegalArgumentException("Patient not found"));
	}

	@Override
	public Patient createPatientProfile(User user, Address address, PersonDto personDto) {
		if (patientRepository.existsByUser(user)) {
			throw new IllegalArgumentException("Patient profile already exists for user with ID: " + user.getId());
		}

		Patient patient = patientMapper.toEntity(personDto, user, address);
		return patientRepository.save(patient);
	}

	public Patient findById(Long id) {
		return patientRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Patient not found"));
	}

	@Override
	@Transactional(readOnly = true)
	public Long findIdByUserId(Long userId) {
		return patientRepository.findIdByUserId(userId).orElse(null);
	}

}
