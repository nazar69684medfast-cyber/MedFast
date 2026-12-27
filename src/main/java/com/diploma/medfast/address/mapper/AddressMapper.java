package com.diploma.medfast.address.mapper;

import com.diploma.medfast.address.model.Address;
import com.diploma.medfast.registration.dto.AddressDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AddressMapper {

	@Mapping(target = "phone", source = "phoneNumber")
	Address toEntity(AddressDto dto);

}
