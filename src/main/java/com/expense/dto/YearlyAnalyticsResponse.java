package com.expense.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class YearlyAnalyticsResponse {
    private Integer year;
    private BigDecimal yearlyTotal;
    private List<MonthAmountDto> monthWiseExpenses;
    private String highestSpendingMonth;
    private BigDecimal highestSpendingMonthAmount;
}

