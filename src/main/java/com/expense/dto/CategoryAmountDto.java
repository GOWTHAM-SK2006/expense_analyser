package com.expense.dto;

import com.expense.entity.Category;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CategoryAmountDto {
    private Category category;
    private BigDecimal amount;

    public CategoryAmountDto(Category category, BigDecimal amount) {
        this.category = category;
        this.amount = amount;
    }
}
