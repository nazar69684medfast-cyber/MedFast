package com.diploma.medfast.service.mapper;

import com.diploma.medfast.service.dto.ProvidedServiceBaseDto;
import com.diploma.medfast.service.dto.ProvidedServiceCreateDto;
import com.diploma.medfast.service.dto.ProvidedServiceResponseDto;
import com.diploma.medfast.service.model.ProvidedService;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProvidedServiceMapper {

	ProvidedService toEntity(ProvidedServiceCreateDto dto);

	ProvidedServiceResponseDto toDto(ProvidedService entity);

	@BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
	void updateFromDto(ProvidedServiceCreateDto dto, @MappingTarget ProvidedService entity);

	List<ProvidedServiceBaseDto> toDtoList(List<ProvidedService> serviceEntities);

}
