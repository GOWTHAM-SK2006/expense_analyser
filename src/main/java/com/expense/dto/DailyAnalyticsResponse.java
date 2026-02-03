package com.expense.dto;

import com.expense.entity.Category;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
public class DailyAnalyticsResponse {
    private LocalDate date;
    private BigDecimal totalExpense;
    private Map<Category, BigDecimal> categoryWiseSplit;
    private Category highestExpenseCategory;
}
