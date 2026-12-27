package com.diploma.medfast.appointment.service;

import com.diploma.medfast.appointment.dto.PatientLabHistoryDTO;
import com.diploma.medfast.appointment.dto.TestCreateWithLabsDto;
import com.diploma.medfast.appointment.mapper.TestMapper;
import com.diploma.medfast.appointment.model.AppointmentStatus;
import com.diploma.medfast.appointment.model.AppointmentType;
import com.diploma.medfast.appointment.model.Test;
import com.diploma.medfast.appointment.repository.TestRepository;
import com.diploma.medfast.appointment.service.cache.TestCacheService;
import com.diploma.medfast.clinic.model.Clinic;
import com.diploma.medfast.clinic.service.ClinicService;
import com.diploma.medfast.labresult.service.LabResultService;
import com.diploma.medfast.labtest.model.LabTest;
import com.diploma.medfast.labtest.service.LabTestService;
import com.diploma.medfast.patient.model.Patient;
import com.diploma.medfast.patient.service.PatientService;
import com.diploma.medfast.statistics.dto.response.AppointmentStatusCounts;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import com.diploma.medfast.wrapper.CachedPage;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TestServiceImpl implements TestService {

	private final TestRepository testRepository;

	private final PatientService patientService;

	private final LabTestService labTestService;

	private final LabResultService labResultService;

	private final ClinicService clinicService;

	private final TestMapper testMapper;

	private final TestCacheService testCacheService;

	@Override
	@Transactional(readOnly = true)
	public Page<PatientLabHistoryDTO> getPatientLabHistory(Long userId, Pageable pageable) {
		CachedPage<PatientLabHistoryDTO> cached = testCacheService.getPatientLabHistory(userId,
				pageable.getPageNumber(), pageable.getPageSize());

		return new PageImpl<>(cached.content(), pageable, cached.totalElements());
	}

	@Override
	@Transactional
	@CacheEvict(cacheNames = "patientTestHistory", allEntries = true)
	public void createWithLabs(TestCreateWithLabsDto req) {
		Patient patient = patientService.getById(req.patientId());
		Clinic clinic = clinicService.findById(req.clinicId());

		Set<Long> uniqueIds = new LinkedHashSet<>(req.labTestIds());
		List<LabTest> labTests = labTestService.findAllById(uniqueIds);

		Test testAppointment = testMapper.toLabAppointment(req, patient, clinic);
		testAppointment.setType(AppointmentType.TEST);
		testAppointment.setStatus(AppointmentStatus.SCHEDULED_CONFIRMED);

		testRepository.save(testAppointment);
		labResultService.createForAppointment(testAppointment, labTests);
	}

	@Override
	public AppointmentStatusCounts getStatusStatisticsByClinic(Long clinicId, LocalDate startDate, LocalDate endDate) {
		return testRepository.getStatusStatisticsByClinic(clinicId, startDate, endDate);
	}

}
