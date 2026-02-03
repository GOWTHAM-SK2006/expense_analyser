package com.expense.dto;

import com.expense.entity.Category;
import com.expense.entity.PaymentMode;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
public class ExpenseResponse {
    private Long id;
    private LocalDate expenseDate;
    private BigDecimal amount;
    private Category category;
    private PaymentMode paymentMode;
    private String description;
    private Instant createdAt;
}
