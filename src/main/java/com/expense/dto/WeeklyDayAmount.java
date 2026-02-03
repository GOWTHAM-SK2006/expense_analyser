package com.expense.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class WeeklyDayAmount {
    private String day;
    private String date;
    private BigDecimal amount;

    public WeeklyDayAmount(String day, String date, BigDecimal amount) {
        this.day = day;
        this.date = date;
        this.amount = amount;
    }
}
