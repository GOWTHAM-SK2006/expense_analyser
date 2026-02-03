package com.expense.service;

import com.expense.dto.BudgetRequest;
import com.expense.dto.BudgetResponse;
import com.expense.entity.Budget;
import com.expense.entity.User;
import com.expense.repository.BudgetRepository;
import com.expense.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    public BudgetService(BudgetRepository budgetRepository, UserRepository userRepository) {
        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BudgetResponse set(Long userId, BudgetRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Optional<Budget> opt = budgetRepository.findByUserIdAndYearAndMonth(userId, req.getYear(), req.getMonth());
        Budget b;
        if (opt.isPresent()) {
            b = opt.get();
            b.setAmount(req.getAmount());
        } else {
            b = new Budget();
            b.setUser(user);
            b.setYear(req.getYear());
            b.setMonth(req.getMonth());
            b.setAmount(req.getAmount());
        }
        b = budgetRepository.save(b);
        return toResponse(b);
    }

    public Optional<BudgetResponse> get(Long userId, int year, int month) {
        return budgetRepository.findByUserIdAndYearAndMonth(userId, year, month)
                .map(this::toResponse);
    }

    private BudgetResponse toResponse(Budget b) {
        BudgetResponse r = new BudgetResponse();
        r.setId(b.getId());
        r.setYear(b.getYear());
        r.setMonth(b.getMonth());
        r.setAmount(b.getAmount());
        return r;
    }
}
