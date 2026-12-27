package com.diploma.medfast.labresult.service;

import com.diploma.medfast.appointment.model.Test;
import com.diploma.medfast.labresult.model.LabResult;
import com.diploma.medfast.labresult.model.LabResultStatus;
import com.diploma.medfast.labresult.repository.LabResultRepository;
import com.diploma.medfast.labtest.model.LabTest;
import com.diploma.medfast.statistics.dto.response.LabResultStatusCounts;
import java.time.LocalDate;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@AllArgsConstructor
public class LabResultServiceImpl implements LabResultService {

	private final LabResultRepository labResultRepository;

	@Override
	public void createForAppointment(Test test, List<LabTest> tests) {
		List<LabResult> results = tests.stream().map(labTest -> {
			LabResult lr = new LabResult();
			lr.setTest(test);
			lr.setLabTest(labTest);
			lr.setStatus(LabResultStatus.PROCESSING);
			return lr;
		}).toList();

		labResultRepository.saveAll(results);
	}

	@Override
	@Transactional(readOnly = true)
	public LabResultStatusCounts getStatusStatistics(LocalDate startDate, LocalDate endDate) {
		return labResultRepository.getStatusCounts(startDate, endDate);
	}

	@Override
	public LabResultStatusCounts getStatusCountsByClinic(Long clinicId, LocalDate startDate, LocalDate endDate) {
		return labResultRepository.getStatusCountsByClinic(clinicId, startDate, endDate);
	}

}
