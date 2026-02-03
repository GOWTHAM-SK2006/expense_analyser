package com.expense.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetRequest {
    @NotNull
    @Min(2020)
    @Max(2100)
    private Integer year;
    @NotNull
    @Min(1)
    @Max(12)
    private Integer month;
    @NotNull
    @DecimalMin("0")
    private BigDecimal amount;
}
