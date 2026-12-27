package com.diploma.medfast.labresult.service;

import com.diploma.medfast.appointment.model.Test;
import com.diploma.medfast.labtest.model.LabTest;
import com.diploma.medfast.statistics.dto.response.LabResultStatusCounts;
import java.time.LocalDate;
import java.util.List;

public interface LabResultService {

	void createForAppointment(Test test, List<LabTest> tests);

	LabResultStatusCounts getStatusStatistics(LocalDate startDate, LocalDate endDate);

	LabResultStatusCounts getStatusCountsByClinic(Long clinicId, LocalDate startDate, LocalDate endDate);

}
