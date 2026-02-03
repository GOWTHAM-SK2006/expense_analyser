package com.expense.service;

import com.expense.dto.ExpenseRequest;
import com.expense.dto.ExpenseResponse;
import com.expense.entity.Category;
import com.expense.entity.Expense;
import com.expense.entity.PaymentMode;
import com.expense.entity.User;
import com.expense.repository.ExpenseRepository;
import com.expense.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ExpenseResponse add(Long userId, ExpenseRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Expense e = new Expense();
        e.setUser(user);
        mapRequestToExpense(req, e);
        e = expenseRepository.save(e);
        return toResponse(e);
    }

    @Transactional
    public ExpenseResponse update(Long userId, Long expenseId, ExpenseRequest req) {
        Expense e = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        if (!e.getUser().getId().equals(userId)) {
            throw new RuntimeException("Forbidden");
        }
        mapRequestToExpense(req, e);
        e = expenseRepository.save(e);
        return toResponse(e);
    }

    @Transactional
    public void delete(Long userId, Long expenseId) {
        Expense e = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        if (!e.getUser().getId().equals(userId)) {
            throw new RuntimeException("Forbidden");
        }
        expenseRepository.delete(e);
    }

    public Page<ExpenseResponse> getHistory(Long userId, LocalDate startDate, LocalDate endDate,
                                            Category category, PaymentMode paymentMode,
                                            String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "expenseDate"));
        Page<Expense> expenses = expenseRepository.findByFilters(
                userId, startDate, endDate, category, paymentMode,
                (search != null && !search.isBlank()) ? search.trim() : null, pageable);
        return expenses.map(this::toResponse);
    }

    public Optional<ExpenseResponse> getById(Long userId, Long expenseId) {
        return expenseRepository.findById(expenseId)
                .filter(e -> e.getUser().getId().equals(userId))
                .map(this::toResponse);
    }

    private void mapRequestToExpense(ExpenseRequest req, Expense e) {
        e.setExpenseDate(req.getExpenseDate());
        e.setAmount(req.getAmount());
        e.setCategory(req.getCategory());
        e.setPaymentMode(req.getPaymentMode());
        e.setDescription(req.getDescription());
    }

    private ExpenseResponse toResponse(Expense e) {
        ExpenseResponse r = new ExpenseResponse();
        r.setId(e.getId());
        r.setExpenseDate(e.getExpenseDate());
        r.setAmount(e.getAmount());
        r.setCategory(e.getCategory());
        r.setPaymentMode(e.getPaymentMode());
        r.setDescription(e.getDescription());
        r.setCreatedAt(e.getCreatedAt());
        return r;
    }
}
