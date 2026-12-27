package com.diploma.medfast.labtest.repository;

import com.diploma.medfast.labtest.model.LabTest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LabTestRepository extends JpaRepository<LabTest, Long> {

}
