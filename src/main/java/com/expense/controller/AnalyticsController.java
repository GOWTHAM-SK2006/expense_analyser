package com.expense.controller;

import com.expense.dto.*;
import com.expense.service.AnalyticsService;
import com.expense.util.SecurityUtil;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/daily")
    public ResponseEntity<DailyAnalyticsResponse> getDaily(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(analyticsService.getDaily(userId, date));
    }

    @GetMapping("/weekly")
    public ResponseEntity<WeeklyAnalyticsResponse> getWeekly(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startOfWeek) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(analyticsService.getWeekly(userId, startOfWeek));
    }

    @GetMapping("/monthly")
    public ResponseEntity<MonthlyAnalyticsResponse> getMonthly(
            @RequestParam int year, @RequestParam int month) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(analyticsService.getMonthly(userId, year, month));
    }

    @GetMapping("/yearly")
    public ResponseEntity<YearlyAnalyticsResponse> getYearly(@RequestParam int year) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(analyticsService.getYearly(userId, year));
    }

    @GetMapping("/budget-alert")
    public ResponseEntity<BudgetAlertResponse> getBudgetAlert(
            @RequestParam int year, @RequestParam int month) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(analyticsService.getBudgetAlert(userId, year, month));
    }

    @GetMapping("/insights")
    public ResponseEntity<InsightResponse> getInsights(
            @RequestParam int year, @RequestParam int month) {
        Long userId = SecurityUtil.getCurrentUserId();
        return ResponseEntity.ok(analyticsService.getInsights(userId, year, month));
    }
}
