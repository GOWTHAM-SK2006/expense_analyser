package com.expense.dto;

import com.expense.entity.Category;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class MonthlyAnalyticsResponse {
    private Integer year;
    private Integer month;
    private BigDecimal monthlyTotal;
    private Map<Category, BigDecimal> categoryWiseSplit;
    private List<CategoryAmountDto> topThreeCategories;
    private BigDecimal previousMonthTotal;
    private Double monthOverMonthChangePercent;
}

@Data
class CategoryAmount {
    private Category category;
    private BigDecimal amount;
}
