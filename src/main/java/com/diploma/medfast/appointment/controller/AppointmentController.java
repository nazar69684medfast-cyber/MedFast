package com.diploma.medfast.appointment.controller;

import com.diploma.medfast.api.response.ErrorResponseDto;
import com.diploma.medfast.appointment.dto.AppointmentCreateDto;
import com.diploma.medfast.appointment.dto.AppointmentListItemDto;
import com.diploma.medfast.appointment.dto.AppointmentUpdateDto;
import com.diploma.medfast.appointment.dto.DoctorAppointmentItemDto;
import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.service.AppointmentService;
import com.diploma.medfast.auth.core.CustomUserDetails;
import com.diploma.medfast.constants.ApiPaths;
import com.diploma.medfast.wrapper.ResponseWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(ApiPaths.APPOINTMENT_ENDPOINT)
@RequiredArgsConstructor
@Tag(name = "Appointments", description = "Endpoints for managing appointments")
public class AppointmentController {

	private final AppointmentService appointmentService;

	@Operation(summary = "Create appointment",
			description = "Creates an appointment against an active referral issued by a doctor")
	@ApiResponses({ @ApiResponse(responseCode = "201", description = "Appointment created"),
			@ApiResponse(responseCode = "400", description = "Validation error",
					content = @Content(schema = @Schema(implementation = ErrorResponseDto.class))),
			@ApiResponse(responseCode = "404", description = "Doctor or referral not found",
					content = @Content(schema = @Schema(implementation = ErrorResponseDto.class))) })
	@PostMapping
	@PreAuthorize("hasRole('PATIENT') && @securityService.canUseReferral(#dto.referralId)")
	@ResponseStatus(HttpStatus.CREATED)
	public ResponseWrapper<Long> createAppointment(@Valid @RequestBody AppointmentCreateDto dto) {
		Long id = appointmentService.create(dto);
		return ResponseWrapper.withStatus(HttpStatus.CREATED, id);
	}

	@Operation(summary = "List my appointments",
			description = "Returns a page of the current patient's appointments across all types")
	@GetMapping
	@PreAuthorize("hasRole('PATIENT')")
	public ResponseWrapper<Page<AppointmentListItemDto>> getMyAppointments(
			@AuthenticationPrincipal CustomUserDetails user, @ParameterObject @PageableDefault(size = 10, sort = "date",
					direction = Sort.Direction.DESC) Pageable pageable) {
		return ResponseWrapper.ok(appointmentService.getForPatient(user.getPatientId(), pageable));
	}

	@Operation(summary = "List my schedule",
			description = "Returns a page of appointments booked against referrals issued by the current doctor")
	@GetMapping("/doctor")
	@PreAuthorize("hasRole('DOCTOR')")
	public ResponseWrapper<Page<DoctorAppointmentItemDto>> getDoctorSchedule(
			@AuthenticationPrincipal CustomUserDetails user, @ParameterObject @PageableDefault(size = 10, sort = "date",
					direction = Sort.Direction.DESC) Pageable pageable) {
		return ResponseWrapper.ok(appointmentService.getForDoctor(user.getDoctorId(), pageable));
	}

	@Operation(summary = "Confirm appointment", description = "Confirms previously created appointment draft")
	@ApiResponses({ @ApiResponse(responseCode = "200", description = "Appointment confirmed"),
			@ApiResponse(responseCode = "400", description = "Invalid appointment state",
					content = @Content(schema = @Schema(implementation = ErrorResponseDto.class))),
			@ApiResponse(responseCode = "404", description = "Appointment not found",
					content = @Content(schema = @Schema(implementation = ErrorResponseDto.class))) })
	@PostMapping("/{id}/confirm")
	@PreAuthorize("hasRole('PATIENT') && @securityService.isAppointmentAvailable(#id)")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void confirm(@PathVariable Long id) {
		appointmentService.confirm(id);
	}

	@PatchMapping("/{id}/cancel")
	@PreAuthorize("hasRole('ADMIN') or (hasAnyRole('PATIENT', 'DOCTOR') && @securityService.isAppointmentAvailableExtended(#id))")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void cancelAppointment(@PathVariable Long id) {
		appointmentService.cancelAppointment(id);
	}

	@Operation(summary = "Start consultation",
			description = "Moves a confirmed appointment into the in-consultation state")
	@PatchMapping("/{id}/start")
	@PreAuthorize("hasRole('DOCTOR') && @securityService.isAppointmentAvailableExtended(#id)")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void startConsultation(@PathVariable Long id) {
		appointmentService.changeStatus(id, AppointmentStatus.IN_CONSULTATION);
	}

	@Operation(summary = "Complete appointment", description = "Marks an in-consultation appointment as completed")
	@PatchMapping("/{id}/complete")
	@PreAuthorize("hasRole('DOCTOR') && @securityService.isAppointmentAvailableExtended(#id)")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void complete(@PathVariable Long id) {
		appointmentService.changeStatus(id, AppointmentStatus.COMPLETED);
	}

	@Operation(summary = "Mark appointment missed", description = "Marks a confirmed appointment as missed (no-show)")
	@PatchMapping("/{id}/miss")
	@PreAuthorize("hasRole('DOCTOR') && @securityService.isAppointmentAvailableExtended(#id)")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void markMissed(@PathVariable Long id) {
		appointmentService.changeStatus(id, AppointmentStatus.MISSED);
	}

	@Operation(summary = "Update appointment", description = "Updates appointment details")
	@ApiResponses({ @ApiResponse(responseCode = "200", description = "Appointment updated"),
			@ApiResponse(responseCode = "400", description = "Invalid appointment state",
					content = @Content(schema = @Schema(implementation = ErrorResponseDto.class))),
			@ApiResponse(responseCode = "404", description = "Appointment not found",
					content = @Content(schema = @Schema(implementation = ErrorResponseDto.class))) })
	@PutMapping("/{id}")
	@PreAuthorize("hasRole('PATIENT') && @securityService.isAppointmentAvailable(#id)")
	public ResponseWrapper<Long> update(@PathVariable Long id, @Valid @RequestBody AppointmentUpdateDto dto) {
		return ResponseWrapper.ok(appointmentService.update(dto, id));
	}

}
