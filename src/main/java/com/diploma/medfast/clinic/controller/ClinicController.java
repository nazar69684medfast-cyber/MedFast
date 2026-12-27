package com.diploma.medfast.clinic.controller;

import com.diploma.medfast.clinic.dto.ClinicBaseDto;
import com.diploma.medfast.clinic.service.ClinicService;
import com.diploma.medfast.constants.ApiPaths;
import com.diploma.medfast.wrapper.ResponseWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPaths.CLINIC_ENDPOINT)
@RequiredArgsConstructor
@Tag(name = "Clinics", description = "Browse clinics")
public class ClinicController {

	private final ClinicService clinicService;

	@GetMapping
	@Operation(summary = "List all clinics")
	public ResponseWrapper<List<ClinicBaseDto>> getAll() {
		return ResponseWrapper.ok(clinicService.getAll());
	}

	@GetMapping("/{id}")
	@Operation(summary = "Get a clinic by id")
	public ResponseWrapper<ClinicBaseDto> getById(@PathVariable Long id) {
		return ResponseWrapper.ok(clinicService.getById(id));
	}

}
