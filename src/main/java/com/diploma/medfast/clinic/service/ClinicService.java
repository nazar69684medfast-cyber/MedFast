package com.diploma.medfast.clinic.service;

import com.diploma.medfast.clinic.dto.ClinicBaseDto;
import com.diploma.medfast.clinic.model.Clinic;

import java.util.List;
import java.util.Set;

public interface ClinicService {

	List<Clinic> findAllByIds(Set<Long> clinicIds);

	Clinic findById(Long clinicId);

	List<ClinicBaseDto> getAll();

	ClinicBaseDto getById(Long clinicId);

}
