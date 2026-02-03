package com.expense.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetAlertResponse {
    private boolean hasBudget;
    private BigDecimal budgetAmount;
    private BigDecimal spentAmount;
    private BigDecimal remainingAmount;
    private int percentUsed;
    private String alertLevel; // NONE, WARNING_70, EXCEEDED_100
}
