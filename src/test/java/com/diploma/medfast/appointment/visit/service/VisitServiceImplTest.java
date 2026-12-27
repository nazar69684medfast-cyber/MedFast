package com.diploma.medfast.appointment.visit.service;

import com.diploma.medfast.appointment.dto.VisitListItemDto;
import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.appointment.service.VisitServiceImpl;
import com.diploma.medfast.appointment.service.cache.VisitCacheService;
import com.diploma.medfast.clinic.model.Clinic;
import com.diploma.medfast.clinic.service.ClinicService;
import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.doctor.service.DoctorService;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.patient.service.PatientService;
import com.diploma.medfast.service.model.ProvidedService;
import com.diploma.medfast.service.service.ProvidedServiceService;
import com.diploma.medfast.appointment.dto.VisitCreateDto;
import com.diploma.medfast.appointment.mapper.VisitMapper;
import com.diploma.medfast.appointment.model.Visit;
import com.diploma.medfast.appointment.model.VisitType;
import com.diploma.medfast.appointment.repository.VisitRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Slice;
import com.diploma.medfast.wrapper.CachedSlice;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VisitServiceImplTest {

	@Mock
	private VisitRepository visitRepository;

	@Mock
	private VisitMapper visitMapper;

	@Mock
	private PatientService patientService;

	@Mock
	private DoctorService doctorService;

	@Mock
	private ProvidedServiceService providedServiceService;

	@Mock
	private ClinicService clinicService;

	@Mock
	private Authentication authentication;

	@Mock
	private SecurityContext securityContext;

	@Mock
	private VisitCacheService visitCacheService;

	@InjectMocks
	private VisitServiceImpl visitService;

	@Test
	public void shouldCreateVisitWhenInputIsValid() {
		Long patientId = 1L;
		Long doctorId = 2L;
		Long serviceId = 1L;
		Long clinicId = 2L;

		VisitCreateDto dto = new VisitCreateDto("Diagnosis", "Symptoms", "Report", doctorId, serviceId, clinicId);

		Patient patient = new Patient();
		patient.setId(patientId);

		Doctor doctor = new Doctor();
		doctor.setId(doctorId);

		ProvidedService service = new ProvidedService();
		service.setId(serviceId);

		Clinic clinic = new Clinic();
		clinic.setId(clinicId);

		Visit mappedVisit = new Visit();
		mappedVisit.setDiagnosis("Diagnosis");
		mappedVisit.setPatient(patient);
		mappedVisit.setStatus(AppointmentStatus.COMPLETED);
		mappedVisit.setType(AppointmentType.VISIT);

		when(patientService.getById(patientId)).thenReturn(patient);
		when(doctorService.findDoctorById(doctorId)).thenReturn(doctor);
		when(providedServiceService.getProvidedServiceById(serviceId)).thenReturn(service);
		when(clinicService.findById(clinicId)).thenReturn(clinic);

		when(visitMapper.toEntity(dto, patient, doctor, service, clinic)).thenReturn(mappedVisit);

		when(visitRepository.save(mappedVisit)).thenAnswer(inv -> {
			Visit v = inv.getArgument(0);
			v.setId(100L);
			return v;
		});

		long result = visitService.create(patientId, dto);
		assertThat(result).isEqualTo(100L);
		verify(visitMapper).toEntity(dto, patient, doctor, service, clinic);
		verify(visitRepository).save(mappedVisit);
	}

	@Test
	void shouldReturnUpcomingVisitsForPatient() {
		String email = "patient@mail.com";
		Patient patient = new Patient();
		patient.setId(1L);
		VisitListItemDto dto = new VisitListItemDto("John", "Doe", "Clinic", "Kyiv", LocalDate.now(), LocalTime.NOON,
				AppointmentStatus.COMPLETED);
		CachedSlice<VisitListItemDto> slice = new CachedSlice<>(List.of(dto), 0, 10, false);
		Pageable pageable = mock(Pageable.class);
		when(pageable.getPageNumber()).thenReturn(0);
		when(pageable.getPageSize()).thenReturn(10);
		SecurityContextHolder.setContext(securityContext);
		when(securityContext.getAuthentication()).thenReturn(authentication);
		when(authentication.getName()).thenReturn(email);
		when(patientService.getPatientByEmail(email)).thenReturn(patient);

		when(visitCacheService.getVisits(eq(1L), eq(VisitType.UPCOMING), anyInt(), anyInt())).thenReturn(slice);

		Slice<VisitListItemDto> result = visitService.findAllForPatient(VisitType.UPCOMING, pageable);

		assertThat(result.getContent()).containsExactly(dto);
		assertThat(result.hasNext()).isFalse();
		verify(visitCacheService).getVisits(any(), any(), anyInt(), anyInt());
	}

	@Test
	void shouldReturnPastVisitsForPatient() {
		String email = "patient@mail.com";
		Patient patient = new Patient();
		patient.setId(1L);
		VisitListItemDto dto = new VisitListItemDto("Jane", "Doe", "Clinic", "Lviv", LocalDate.now(), LocalTime.NOON,
				AppointmentStatus.COMPLETED);
		CachedSlice<VisitListItemDto> slice = new CachedSlice<>(List.of(dto), 0, 10, true);
		Pageable pageable = mock(Pageable.class);
		when(pageable.getPageNumber()).thenReturn(0);
		when(pageable.getPageSize()).thenReturn(10);
		SecurityContextHolder.setContext(securityContext);
		when(securityContext.getAuthentication()).thenReturn(authentication);
		when(authentication.getName()).thenReturn(email);
		when(patientService.getPatientByEmail(email)).thenReturn(patient);

		when(visitCacheService.getVisits(eq(1L), eq(VisitType.PAST), anyInt(), anyInt())).thenReturn(slice);

		Slice<VisitListItemDto> result = visitService.findAllForPatient(VisitType.PAST, pageable);

		assertThat(result.getContent()).containsExactly(dto);
		assertThat(result.hasNext()).isTrue();
		verify(visitCacheService).getVisits(any(), any(), anyInt(), anyInt());
	}

}
