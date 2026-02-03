package com.expense.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class MonthAmountDto {
    private Integer month;
    private String monthName;
    private BigDecimal amount;

    public MonthAmountDto(int month, String monthName, BigDecimal amount) {
        this.month = month;
        this.monthName = monthName;
        this.amount = amount;
    }
}
