package com.diploma.medfast.chatbot.controller;

import com.diploma.medfast.auth.core.CustomUserDetails;
import com.diploma.medfast.chatbot.dto.VisitSummaryDto;
import com.diploma.medfast.chatbot.summary.VisitSummaryService;
import com.diploma.medfast.chatbot.triage.SymptomReport;
import com.diploma.medfast.constants.ApiPaths;
import com.diploma.medfast.wrapper.ResponseWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPaths.CHATBOT_ENDPOINT + "/summaries")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PATIENT')")
@Tag(name = "Visit summaries", description = "Summaries the patient saved from the AI assistant")
public class VisitSummaryController {

	private final VisitSummaryService visitSummaryService;

	@Operation(summary = "Get my saved visit summaries, newest first")
	@GetMapping
	public ResponseWrapper<List<VisitSummaryDto>> getAll(@AuthenticationPrincipal CustomUserDetails userDetails) {
		return ResponseWrapper.ok(visitSummaryService.findAll(userDetails.getPatientId()));
	}

	@Operation(summary = "Save a visit summary")
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ResponseWrapper<VisitSummaryDto> save(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody SymptomReport report) {
		return ResponseWrapper.withStatus(HttpStatus.CREATED,
				visitSummaryService.save(userDetails.getPatientId(), report));
	}

	@Operation(summary = "Delete one of my visit summaries")
	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@AuthenticationPrincipal CustomUserDetails userDetails, @PathVariable Long id) {
		visitSummaryService.delete(userDetails.getPatientId(), id);
	}

}
