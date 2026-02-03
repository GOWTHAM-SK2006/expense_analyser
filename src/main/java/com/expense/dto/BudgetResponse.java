package com.expense.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetResponse {
    private Long id;
    private Integer year;
    private Integer month;
    private BigDecimal amount;
}
