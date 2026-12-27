package com.diploma.medfast.address.repository;

import com.diploma.medfast.address.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AddressRepository extends JpaRepository<Address, Long> {

}
