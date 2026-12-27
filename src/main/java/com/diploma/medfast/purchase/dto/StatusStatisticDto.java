package com.diploma.medfast.purchase.dto;

import com.diploma.medfast.purchase.model.PaymentStatus;

import java.math.BigDecimal;

public record StatusStatisticDto(

		PaymentStatus status,

		Long count,

		BigDecimal amount

) {
}
