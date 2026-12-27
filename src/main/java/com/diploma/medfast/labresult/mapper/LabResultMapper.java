package com.diploma.medfast.labresult.mapper;

import com.diploma.medfast.appointment.dto.LabResultDTO;
import com.diploma.medfast.appointment.dto.PatientLabHistoryDTO;
import com.diploma.medfast.labresult.model.LabResult;
import com.diploma.medfast.appointment.model.Test;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface LabResultMapper {

	@Mapping(target = "appointmentId", source = "id")
	@Mapping(target = "date", source = "date")
	@Mapping(target = "appointmentStatus", source = "status")
	@Mapping(target = "tests", source = "labResults")
	PatientLabHistoryDTO toHistoryDto(Test test);

	@Mapping(target = "testName", source = "labTest.name")
	LabResultDTO toLabResultDto(LabResult labResult);

}
