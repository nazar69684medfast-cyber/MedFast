package com.diploma.medfast.address.service;

import com.diploma.medfast.address.model.Address;
import com.diploma.medfast.registration.dto.AddressDto;

public interface AddressService {

	Address create(AddressDto dto);

}
