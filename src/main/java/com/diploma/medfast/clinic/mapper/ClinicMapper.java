package com.diploma.medfast.clinic.mapper;

import com.diploma.medfast.address.dto.ClinicAddressBaseDto;
import com.diploma.medfast.address.model.Address;
import com.diploma.medfast.clinic.dto.ClinicBaseDto;
import com.diploma.medfast.clinic.model.Clinic;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ClinicMapper {

	ClinicBaseDto toDto(Clinic clinic);

	ClinicAddressBaseDto toAddressDto(Address address);

}
