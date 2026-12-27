package com.diploma.medfast.clinic.service;

import com.diploma.medfast.clinic.dto.ClinicBaseDto;
import com.diploma.medfast.clinic.mapper.ClinicMapper;
import com.diploma.medfast.clinic.model.Clinic;
import com.diploma.medfast.clinic.repository.ClinicRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ClinicServiceImpl implements ClinicService {

	private final ClinicRepository clinicRepository;

	private final ClinicMapper clinicMapper;

	@Override
	@Transactional(readOnly = true)
	public List<Clinic> findAllByIds(Set<Long> clinicIds) {
		return clinicRepository.findAllById(clinicIds);
	}

	@Override
	public Clinic findById(Long id) {
		return clinicRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Clinic not found"));
	}

	@Override
	@Transactional(readOnly = true)
	public List<ClinicBaseDto> getAll() {
		return clinicRepository.findAll().stream().map(clinicMapper::toDto).toList();
	}

	@Override
	@Transactional(readOnly = true)
	public ClinicBaseDto getById(Long clinicId) {
		return clinicMapper.toDto(findById(clinicId));
	}

}
