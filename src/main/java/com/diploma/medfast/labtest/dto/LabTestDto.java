package com.diploma.medfast.labtest.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "A lab test that can be ordered for a patient")
public record LabTestDto(Long id, String name, String description, BigDecimal price) {
}
