package com.expense.dto;

import lombok.Data;

import java.util.List;

@Data
public class InsightResponse {
    private List<String> insights;
}
