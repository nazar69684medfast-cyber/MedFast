package com.diploma.medfast.purchase.service;

import com.diploma.medfast.purchase.dto.PurchaseReportDto;
import com.diploma.medfast.purchase.model.Purchase;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PurchaseService {

	void save(Purchase purchase);

	Optional<Purchase> findByStripePaymentIntentId(String id);

	PurchaseReportDto getReport(LocalDateTime from, LocalDateTime to, Pageable pageable);

}
