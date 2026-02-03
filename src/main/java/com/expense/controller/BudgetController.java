package com.expense.controller;

import com.expense.dto.BudgetRequest;
import com.expense.dto.BudgetResponse;
import com.expense.service.BudgetService;
import com.expense.util.SecurityUtil;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> set(@Valid @RequestBody BudgetRequest request) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(budgetService.set(userId, request));
    }

    @GetMapping
    public ResponseEntity<BudgetResponse> get(@RequestParam int year, @RequestParam int month) {
        Long userId = SecurityUtil.getCurrentUserId();
        Optional<BudgetResponse> opt = budgetService.get(userId, year, month);
        return opt.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
}
