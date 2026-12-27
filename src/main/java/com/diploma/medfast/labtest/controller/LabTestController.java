package com.diploma.medfast.labtest.controller;

import com.diploma.medfast.constants.ApiPaths;
import com.diploma.medfast.labtest.dto.LabTestDto;
import com.diploma.medfast.labtest.service.LabTestService;
import com.diploma.medfast.wrapper.ResponseWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPaths.LAB_TEST_ENDPOINT)
@RequiredArgsConstructor
@Tag(name = "Lab tests", description = "Catalogue of orderable lab tests")
public class LabTestController {

	private final LabTestService labTestService;

	@GetMapping
	@Operation(summary = "List all orderable lab tests")
	public ResponseWrapper<List<LabTestDto>> getAll() {
		return ResponseWrapper.ok(labTestService.getAll());
	}

}
