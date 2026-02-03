package com.expense.repository;

import com.expense.entity.Category;
import com.expense.entity.Expense;
import com.expense.entity.PaymentMode;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    Page<Expense> findByUserIdOrderByExpenseDateDesc(Long userId, Pageable pageable);

    @Query("SELECT e FROM Expense e WHERE e.user.id = :userId " +
           "AND (:startDate IS NULL OR e.expenseDate >= :startDate) " +
           "AND (:endDate IS NULL OR e.expenseDate <= :endDate) " +
           "AND (:category IS NULL OR e.category = :category) " +
           "AND (:paymentMode IS NULL OR e.paymentMode = :paymentMode) " +
           "AND (:search IS NULL OR LOWER(e.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY e.expenseDate DESC")
    Page<Expense> findByFilters(@Param("userId") Long userId,
                               @Param("startDate") LocalDate startDate,
                               @Param("endDate") LocalDate endDate,
                               @Param("category") Category category,
                               @Param("paymentMode") PaymentMode paymentMode,
                               @Param("search") String search,
                               Pageable pageable);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId AND e.expenseDate = :date")
    BigDecimal sumByUserIdAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT e.category, COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId AND e.expenseDate = :date GROUP BY e.category")
    List<Object[]> sumByUserIdAndDateGroupByCategory(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT e.expenseDate, COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId " +
           "AND e.expenseDate >= :start AND e.expenseDate <= :end GROUP BY e.expenseDate ORDER BY e.expenseDate")
    List<Object[]> sumByUserIdAndDateRangeGroupByDate(@Param("userId") Long userId,
                                                     @Param("start") LocalDate start,
                                                     @Param("end") LocalDate end);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId " +
           "AND e.expenseDate >= :start AND e.expenseDate <= :end")
    BigDecimal sumByUserIdAndDateRange(@Param("userId") Long userId,
                                       @Param("start") LocalDate start,
                                       @Param("end") LocalDate end);

    @Query("SELECT e.category, COALESCE(SUM(e.amount), 0) FROM Expense e WHERE e.user.id = :userId " +
           "AND e.expenseDate >= :start AND e.expenseDate <= :end GROUP BY e.category")
    List<Object[]> sumByUserIdAndDateRangeGroupByCategory(@Param("userId") Long userId,
                                                         @Param("start") LocalDate start,
                                                         @Param("end") LocalDate end);

    @Query("SELECT e FROM Expense e WHERE e.user.id = :userId " +
           "AND e.expenseDate >= :start AND e.expenseDate <= :end " +
           "ORDER BY e.expenseDate DESC")
    List<Expense> findByUserIdAndDateRange(@Param("userId") Long userId,
                                           @Param("start") LocalDate start,
                                           @Param("end") LocalDate end);
}
