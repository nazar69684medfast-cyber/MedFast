package com.diploma.medfast.service.service;

import com.diploma.medfast.service.dto.ProvidedServiceCreateDto;
import com.diploma.medfast.service.dto.ProvidedServiceResponseDto;
import com.diploma.medfast.service.model.ProvidedService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProvidedServiceService {

	List<ProvidedServiceResponseDto> getAll();

	ProvidedServiceResponseDto getById(Long id);

	long create(ProvidedServiceCreateDto dto);

	void deleteById(Long id);

	long update(Long id, ProvidedServiceCreateDto dto);

	ProvidedService getProvidedServiceById(Long id);

	Page<ProvidedServiceResponseDto> search(String query, Pageable pageable);

}
