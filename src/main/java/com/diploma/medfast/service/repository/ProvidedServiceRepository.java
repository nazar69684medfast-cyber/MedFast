package com.diploma.medfast.service.repository;

import com.diploma.medfast.service.model.ProvidedService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface ProvidedServiceRepository
		extends JpaRepository<ProvidedService, Long>, JpaSpecificationExecutor<ProvidedService> {

}
