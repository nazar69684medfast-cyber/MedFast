package com.diploma.medfast.labtest.service;

import com.diploma.medfast.labtest.dto.LabTestDto;
import com.diploma.medfast.labtest.model.LabTest;
import java.util.List;
import java.util.Set;

public interface LabTestService {

	List<LabTest> findAllById(Set<Long> labTestIds);

	List<LabTestDto> getAll();

}
