package com.diploma.medfast.labtest.service;

import com.diploma.medfast.labtest.dto.LabTestDto;
import com.diploma.medfast.labtest.model.LabTest;
import com.diploma.medfast.labtest.repository.LabTestRepository;
import java.util.List;
import java.util.Set;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@AllArgsConstructor
public class LabTestServiceImpl implements LabTestService {

	private final LabTestRepository labTestRepository;

	@Override
	public List<LabTest> findAllById(Set<Long> labTestIds) {
		List<LabTest> tests = labTestRepository.findAllById(labTestIds);

		if (tests.size() != labTestIds.size()) {
			throw new IllegalArgumentException("Some lab_test_ids are invalid");
		}

		return tests;
	}

	@Override
	@Transactional(readOnly = true)
	public List<LabTestDto> getAll() {
		return labTestRepository.findAll()
			.stream()
			.map(t -> new LabTestDto(t.getId(), t.getName(), t.getDescription(), t.getPrice()))
			.toList();
	}

}
