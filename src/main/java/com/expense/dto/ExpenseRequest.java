package com.expense.dto;

import com.expense.entity.Category;
import com.expense.entity.PaymentMode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ExpenseRequest {
    @NotNull
    private LocalDate expenseDate;
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal amount;
    @NotNull
    private Category category;
    @NotNull
    private PaymentMode paymentMode;
    private String description;
}
