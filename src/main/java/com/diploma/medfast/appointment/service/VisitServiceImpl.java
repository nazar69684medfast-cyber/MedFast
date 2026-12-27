package com.diploma.medfast.appointment.service;

import com.diploma.medfast.appointment.dto.VisitCreateDto;
import com.diploma.medfast.appointment.dto.VisitListItemDto;
import com.diploma.medfast.appointment.mapper.VisitMapper;
import com.diploma.medfast.appointment.model.Visit;
import com.diploma.medfast.appointment.model.VisitType;
import com.diploma.medfast.appointment.repository.VisitRepository;
import com.diploma.medfast.appointment.service.cache.VisitCacheService;
import com.diploma.medfast.clinic.model.Clinic;
import com.diploma.medfast.clinic.service.ClinicService;
import com.diploma.medfast.doctor.model.Doctor;
import com.diploma.medfast.doctor.service.DoctorService;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.patient.service.PatientService;
import com.diploma.medfast.service.model.ProvidedService;
import com.diploma.medfast.service.service.ProvidedServiceService;
import com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts;
import com.diploma.medfast.wrapper.CachedSlice;
import jakarta.transaction.Transactional;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.domain.SliceImpl;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class VisitServiceImpl implements VisitService {

	private final VisitRepository visitRepository;

	private final VisitMapper visitMapper;

	private final PatientService patientService;

	private final DoctorService doctorService;

	private final ProvidedServiceService providedServiceService;

	private final ClinicService clinicService;

	private final VisitCacheService visitCacheService;

	@Override
	@Transactional
	@CacheEvict(cacheNames = "patientVisits", allEntries = true)
	public Long create(Long patientId, VisitCreateDto dto) {
		Patient patient = patientService.getById(patientId);
		Doctor doctor = doctorService.findDoctorById(dto.doctorId());
		ProvidedService service = providedServiceService.getProvidedServiceById(dto.serviceId());
		Clinic clinic = clinicService.findById(dto.clinicId());

		Visit visit = visitMapper.toEntity(dto, patient, doctor, service, clinic);
		return visitRepository.save(visit).getId();
	}

	@Override
	public Slice<VisitListItemDto> findAllForPatient(VisitType type, Pageable pageable) {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		String email = auth.getName();
		Patient patient = patientService.getPatientByEmail(email);

		CachedSlice<VisitListItemDto> cached = visitCacheService.getVisits(patient.getId(), type,
				pageable.getPageNumber(), pageable.getPageSize());

		return new SliceImpl<>(cached.content(), pageable, cached.hasNext());
	}

	@Override
	public AppointmentStatusCounts getStatusStatisticsByClinic(Long clinicId, LocalDate startDate, LocalDate endDate) {
		return visitRepository.getStatusStatisticsByClinic(clinicId, startDate, endDate);
	}

	@Override
	public AppointmentStatusCounts getStatusStatisticsByDoctor(Long doctorId, LocalDate start, LocalDate end) {
		return visitRepository.getStatusStatisticsByDoctor(doctorId, start, end);
	}

}
