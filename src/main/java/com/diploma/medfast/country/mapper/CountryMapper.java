package com.diploma.medfast.country.mapper;

import com.diploma.medfast.country.dto.CountryResponseDto;
import com.diploma.medfast.country.model.Country;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CountryMapper {

	CountryResponseDto toDto(Country entity);

}
