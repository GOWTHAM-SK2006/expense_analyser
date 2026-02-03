package com.expense.service;

import com.expense.dto.*;
import com.expense.entity.Category;
import com.expense.repository.BudgetRepository;
import com.expense.repository.ExpenseRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private static final String[] MONTH_NAMES = {"Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};

    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;

    public AnalyticsService(ExpenseRepository expenseRepository, BudgetRepository budgetRepository) {
        this.expenseRepository = expenseRepository;
        this.budgetRepository = budgetRepository;
    }

    public DailyAnalyticsResponse getDaily(Long userId, LocalDate date) {
        BigDecimal total = expenseRepository.sumByUserIdAndDate(userId, date);
        if (total == null) total = BigDecimal.ZERO;
        List<Object[]> rows = expenseRepository.sumByUserIdAndDateGroupByCategory(userId, date);
        Map<Category, BigDecimal> categoryWise = new LinkedHashMap<>();
        for (Category c : Category.values()) {
            categoryWise.put(c, BigDecimal.ZERO);
        }
        Category highest = null;
        BigDecimal highestAmount = BigDecimal.ZERO;
        for (Object[] row : rows) {
            Category cat = (Category) row[0];
            BigDecimal amt = (BigDecimal) row[1];
            categoryWise.put(cat, amt);
            if (amt.compareTo(highestAmount) > 0) {
                highestAmount = amt;
                highest = cat;
            }
        }
        DailyAnalyticsResponse r = new DailyAnalyticsResponse();
        r.setDate(date);
        r.setTotalExpense(total);
        r.setCategoryWiseSplit(categoryWise);
        r.setHighestExpenseCategory(highest);
        return r;
    }

    public WeeklyAnalyticsResponse getWeekly(Long userId, LocalDate startOfWeek) {
        LocalDate endOfWeek = startOfWeek.plusDays(6);
        List<Object[]> rows = expenseRepository.sumByUserIdAndDateRangeGroupByDate(userId, startOfWeek, endOfWeek);
        Map<LocalDate, BigDecimal> byDate = new HashMap<>();
        for (Object[] row : rows) {
            byDate.put((LocalDate) row[0], (BigDecimal) row[1]);
        }
        List<WeeklyDayAmount> dayWise = new ArrayList<>();
        BigDecimal weeklyTotal = BigDecimal.ZERO;
        for (int i = 0; i < 7; i++) {
            LocalDate d = startOfWeek.plusDays(i);
            BigDecimal amt = byDate.getOrDefault(d, BigDecimal.ZERO);
            weeklyTotal = weeklyTotal.add(amt);
            DayOfWeek dow = d.getDayOfWeek();
            dayWise.add(new WeeklyDayAmount(
                    dow.getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                    d.toString(),
                    amt
            ));
        }
        BigDecimal avg = weeklyTotal.divide(BigDecimal.valueOf(7), 2, RoundingMode.HALF_UP);
        WeeklyAnalyticsResponse r = new WeeklyAnalyticsResponse();
        r.setDayWiseExpenses(dayWise);
        r.setWeeklyTotal(weeklyTotal);
        r.setAverageDailySpending(avg);
        return r;
    }

    public MonthlyAnalyticsResponse getMonthly(Long userId, int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        BigDecimal monthlyTotal = expenseRepository.sumByUserIdAndDateRange(userId, start, end);
        if (monthlyTotal == null) monthlyTotal = BigDecimal.ZERO;
        List<Object[]> rows = expenseRepository.sumByUserIdAndDateRangeGroupByCategory(userId, start, end);
        Map<Category, BigDecimal> categoryWise = new LinkedHashMap<>();
        for (Category c : Category.values()) {
            categoryWise.put(c, BigDecimal.ZERO);
        }
        List<CategoryAmountDto> list = new ArrayList<>();
        for (Object[] row : rows) {
            Category cat = (Category) row[0];
            BigDecimal amt = (BigDecimal) row[1];
            categoryWise.put(cat, amt);
            list.add(new CategoryAmountDto(cat, amt));
        }
        list.sort((a, b) -> b.getAmount().compareTo(a.getAmount()));
        List<CategoryAmountDto> topThree = list.stream().limit(3).collect(Collectors.toList());

        LocalDate prevStart = start.minusMonths(1);
        LocalDate prevEnd = prevStart.withDayOfMonth(prevStart.lengthOfMonth());
        BigDecimal previousMonthTotal = expenseRepository.sumByUserIdAndDateRange(userId, prevStart, prevEnd);
        if (previousMonthTotal == null) previousMonthTotal = BigDecimal.ZERO;
        Double momChange = null;
        if (previousMonthTotal.compareTo(BigDecimal.ZERO) != 0) {
            momChange = monthlyTotal.subtract(previousMonthTotal)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(previousMonthTotal, 2, RoundingMode.HALF_UP)
                    .doubleValue();
        }

        MonthlyAnalyticsResponse r = new MonthlyAnalyticsResponse();
        r.setYear(year);
        r.setMonth(month);
        r.setMonthlyTotal(monthlyTotal);
        r.setCategoryWiseSplit(categoryWise);
        r.setTopThreeCategories(topThree);
        r.setPreviousMonthTotal(previousMonthTotal);
        r.setMonthOverMonthChangePercent(momChange);
        return r;
    }

    public YearlyAnalyticsResponse getYearly(Long userId, int year) {
        LocalDate start = LocalDate.of(year, 1, 1);
        LocalDate end = LocalDate.of(year, 12, 31);
        List<Object[]> rows = expenseRepository.sumByUserIdAndDateRangeGroupByDate(userId, start, end);
        Map<Integer, BigDecimal> byMonth = new HashMap<>();
        for (int m = 1; m <= 12; m++) byMonth.put(m, BigDecimal.ZERO);
        for (Object[] row : rows) {
            LocalDate d = (LocalDate) row[0];
            byMonth.put(d.getMonthValue(), (BigDecimal) row[1]);
        }
        List<MonthAmountDto> monthWise = new ArrayList<>();
        BigDecimal yearlyTotal = BigDecimal.ZERO;
        String highestMonth = null;
        BigDecimal highestAmount = BigDecimal.ZERO;
        for (int m = 1; m <= 12; m++) {
            BigDecimal amt = byMonth.get(m);
            yearlyTotal = yearlyTotal.add(amt);
            monthWise.add(new MonthAmountDto(m, MONTH_NAMES[m - 1], amt));
            if (amt.compareTo(highestAmount) > 0) {
                highestAmount = amt;
                highestMonth = MONTH_NAMES[m - 1];
            }
        }
        YearlyAnalyticsResponse r = new YearlyAnalyticsResponse();
        r.setYear(year);
        r.setYearlyTotal(yearlyTotal);
        r.setMonthWiseExpenses(monthWise);
        r.setHighestSpendingMonth(highestMonth);
        r.setHighestSpendingMonthAmount(highestAmount);
        return r;
    }

    public BudgetAlertResponse getBudgetAlert(Long userId, int year, int month) {
        var budgetOpt = budgetRepository.findByUserIdAndYearAndMonth(userId, year, month);
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        BigDecimal spent = expenseRepository.sumByUserIdAndDateRange(userId, start, end);
        if (spent == null) spent = BigDecimal.ZERO;

        BudgetAlertResponse r = new BudgetAlertResponse();
        r.setSpentAmount(spent);
        if (budgetOpt.isEmpty()) {
            r.setHasBudget(false);
            r.setAlertLevel("NONE");
            return r;
        }
        BigDecimal budgetAmount = budgetOpt.get().getAmount();
        r.setHasBudget(true);
        r.setBudgetAmount(budgetAmount);
        r.setRemainingAmount(budgetAmount.subtract(spent));
        int percentUsed = budgetAmount.compareTo(BigDecimal.ZERO) == 0 ? 0
                : spent.multiply(BigDecimal.valueOf(100)).divide(budgetAmount, 0, RoundingMode.HALF_UP).intValue();
        r.setPercentUsed(percentUsed);
        if (percentUsed >= 100) r.setAlertLevel("EXCEEDED_100");
        else if (percentUsed >= 70) r.setAlertLevel("WARNING_70");
        else r.setAlertLevel("NONE");
        return r;
    }

    public InsightResponse getInsights(Long userId, int year, int month) {
        List<String> insights = new ArrayList<>();
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        List<Object[]> current = expenseRepository.sumByUserIdAndDateRangeGroupByCategory(userId, start, end);
        LocalDate prevStart = start.minusMonths(1);
        LocalDate prevEnd = prevStart.withDayOfMonth(prevStart.lengthOfMonth());
        List<Object[]> previous = expenseRepository.sumByUserIdAndDateRangeGroupByCategory(userId, prevStart, prevEnd);

        Map<Category, BigDecimal> currMap = new HashMap<>();
        for (Object[] row : current) currMap.put((Category) row[0], (BigDecimal) row[1]);
        Map<Category, BigDecimal> prevMap = new HashMap<>();
        for (Object[] row : previous) prevMap.put((Category) row[0], (BigDecimal) row[1]);

        for (Category cat : Category.values()) {
            BigDecimal curr = currMap.getOrDefault(cat, BigDecimal.ZERO);
            BigDecimal prev = prevMap.getOrDefault(cat, BigDecimal.ZERO);
            if (prev.compareTo(BigDecimal.ZERO) == 0) {
                if (curr.compareTo(BigDecimal.ZERO) > 0)
                    insights.add(String.format("You started spending on %s this month (₹%s).", cat, curr));
                continue;
            }
            BigDecimal diff = curr.subtract(prev);
            int pct = diff.multiply(BigDecimal.valueOf(100)).divide(prev, 0, RoundingMode.HALF_UP).intValue();
            if (pct > 0)
                insights.add(String.format("You spent %d%% more on %s this month.", pct, cat));
            else if (pct < 0)
                insights.add(String.format("%s expenses reduced by %d%% compared to last month.", cat, -pct));
        }
        InsightResponse r = new InsightResponse();
        r.setInsights(insights);
        return r;
    }
}
