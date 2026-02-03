package com.expense.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class WeeklyAnalyticsResponse {
    private List<WeeklyDayAmount> dayWiseExpenses;
    private BigDecimal weeklyTotal;
    private BigDecimal averageDailySpending;
}
