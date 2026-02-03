package com.expense.controller;

import com.expense.entity.Expense;
import com.expense.repository.ExpenseRepository;
import com.expense.util.SecurityUtil;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/export")
public class ExportController {

    private final ExpenseRepository expenseRepository;

    public ExportController(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    @GetMapping("/csv")
    public void exportCsv(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            HttpServletResponse response) throws IOException {
        Long userId = SecurityUtil.getCurrentUserId();
        LocalDate start = startDate != null ? startDate : LocalDate.of(2020, 1, 1);
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        List<Expense> expenses = expenseRepository.findByUserIdAndDateRange(userId, start, end);

        response.setContentType("text/csv");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=expenses_" + LocalDate.now() + ".csv");

        try (PrintWriter writer = response.getWriter();
             CSVPrinter csvPrinter = new CSVPrinter(writer, CSVFormat.DEFAULT)) {
            csvPrinter.printRecord("Date", "Amount", "Category", "Payment Mode", "Description");
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            for (Expense e : expenses) {
                csvPrinter.printRecord(
                        e.getExpenseDate().format(formatter),
                        e.getAmount(),
                        e.getCategory(),
                        e.getPaymentMode(),
                        e.getDescription() != null ? e.getDescription() : ""
                );
            }
            csvPrinter.flush();
        }
    }
}
