package com.diploma.medfast.purchase.mapper;

import com.diploma.medfast.purchase.dto.PurchaseResponseDto;
import com.diploma.medfast.purchase.model.Purchase;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface PurchaseMapper {

	@Mapping(target = "patientId", source = "patient.id")
	@Mapping(target = "serviceId", source = "providedService.id")
	PurchaseResponseDto toDto(Purchase purchase);

}
