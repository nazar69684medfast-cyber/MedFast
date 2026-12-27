package com.diploma.medfast.purchase.service;

import com.diploma.medfast.purchase.dto.PurchaseReportDto;
import com.diploma.medfast.purchase.dto.PurchaseResponseDto;
import com.diploma.medfast.purchase.dto.StatusStatisticDto;
import com.diploma.medfast.purchase.mapper.PurchaseMapper;
import com.diploma.medfast.purchase.model.PaymentStatus;
import com.diploma.medfast.purchase.model.Purchase;
import com.diploma.medfast.purchase.repository.PurchaseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PurchaseServiceImpl implements PurchaseService {

	private final PurchaseRepository purchaseRepository;

	private final PurchaseMapper purchaseMapper;

	@Override
	public void save(Purchase purchase) {
		purchaseRepository.save(purchase);
	}

	@Override
	public Optional<Purchase> findByStripePaymentIntentId(String id) {
		return purchaseRepository.findByStripePaymentIntentId(id);
	}

	@Override
	public PurchaseReportDto getReport(LocalDateTime from, LocalDateTime to, Pageable pageable) {

		List<StatusStatisticDto> statistics = purchaseRepository.getStatisticsByStatus(from, to);

		Long completedCount = statistics.stream()
			.filter(s -> PaymentStatus.SUCCESS.equals(s.status()))
			.map(StatusStatisticDto::count)
			.findFirst()
			.orElse(0L);

		Long canceledCount = statistics.stream()
			.filter(s -> PaymentStatus.FAILED.equals(s.status()))
			.map(StatusStatisticDto::count)
			.findFirst()
			.orElse(0L);

		Long totalAmount = statistics.stream()
			.map(StatusStatisticDto::amount)
			.reduce(BigDecimal.ZERO, BigDecimal::add)
			.longValue();

		Page<PurchaseResponseDto> transactionDto = purchaseRepository.findAllByCreatedAtBetween(from, to, pageable)
			.map(purchaseMapper::toDto);

		return new PurchaseReportDto(totalAmount, completedCount, canceledCount, transactionDto);
	}

}
