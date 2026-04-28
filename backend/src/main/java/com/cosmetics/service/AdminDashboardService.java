package com.cosmetics.service;

import com.cosmetics.dto.response.AdminDashboardResponse;
import com.cosmetics.dto.response.CustomerStatsResponse;
import com.cosmetics.dto.response.TopProductResponse;
import com.cosmetics.repository.order.OrderItemRepository;
import com.cosmetics.repository.order.OrderRepository;
import com.cosmetics.repository.auth.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;

    public AdminDashboardResponse getDashboardStatistics(LocalDate startDate, LocalDate endDate) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime start = (startDate != null) ? startDate.atStartOfDay() : now.minusDays(30);
        LocalDateTime end = (endDate != null) ? endDate.atTime(23, 59, 59) : now;

        AdminDashboardResponse response = new AdminDashboardResponse();

        // Summary statistics
        response.setTotalOrders(orderRepository.count());
        response.setTotalCustomers(userRepository.count());
        response.setTotalRevenue(orderRepository.calculateTotalRevenue());

        // Today's revenue
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(23, 59, 59);
        response.setRevenueToday(orderRepository.calculateRevenueByDateRange(todayStart, todayEnd));

        // Average order value
        response.setAverageOrderValue(orderRepository.calculateAverageOrderValue(start, end));

        // Daily revenue and orders
        Map<String, Double> dailyRevenueMap = new LinkedHashMap<>();
        List<Object[]> dailyRevenueData = orderRepository.getDailyRevenue(start, end);
        for (Object[] row : dailyRevenueData) {
            String date = row[0].toString();
            Double revenue = ((Number) row[1]).doubleValue();
            dailyRevenueMap.put(date, revenue);
        }
        response.setDailyRevenue(dailyRevenueMap);

        Map<String, Long> dailyOrdersMap = new LinkedHashMap<>();
        List<Object[]> dailyOrdersData = orderRepository.getDailyOrders(start, end);
        for (Object[] row : dailyOrdersData) {
            String date = row[0].toString();
            Long count = ((Number) row[1]).longValue();
            dailyOrdersMap.put(date, count);
        }
        response.setDailyOrders(dailyOrdersMap);

        // Monthly revenue and orders (last 12 months)
        LocalDateTime monthlyStart = now.minusMonths(12);
        LocalDateTime monthlyEnd = now;

        List<Object[]> monthlyRevenueData = orderRepository.getMonthlyRevenue(monthlyStart, monthlyEnd);
        List<Double> monthlyRevenue = new ArrayList<>(Collections.nCopies(12, 0.0));

        for (Object[] row : monthlyRevenueData) {
            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            Double revenue = ((Number) row[2]).doubleValue();

            YearMonth current = YearMonth.of(year, month);
            YearMonth startMonth = YearMonth.from(monthlyStart);
            int index = (int) startMonth.until(current, java.time.temporal.ChronoUnit.MONTHS);

            if (index >= 0 && index < 12) {
                monthlyRevenue.set(index, revenue);
            }
        }
        response.setMonthlyRevenue(monthlyRevenue);

        List<Object[]> monthlyOrdersData = orderRepository.getMonthlyOrders(monthlyStart, monthlyEnd);
        List<Long> monthlyOrders = new ArrayList<>(Collections.nCopies(12, 0L));

        for (Object[] row : monthlyOrdersData) {
            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            Long count = ((Number) row[2]).longValue();

            YearMonth current = YearMonth.of(year, month);
            YearMonth startMonth = YearMonth.from(monthlyStart);
            int index = (int) startMonth.until(current, java.time.temporal.ChronoUnit.MONTHS);

            if (index >= 0 && index < 12) {
                monthlyOrders.set(index, count);
            }
        }
        response.setMonthlyOrders(monthlyOrders);

        // Top 10 products by revenue
        List<Object[]> topProductsData = orderItemRepository.findTopRevenueProducts(start, end);
        List<TopProductResponse> topProducts = topProductsData.stream()
                .limit(10)
                .map(row -> new TopProductResponse(
                        ((Number) row[0]).longValue(),
                        (String) row[1],
                        ((Number) row[2]).intValue(),
                        ((Number) row[3]).doubleValue()))
                .collect(Collectors.toList());
        response.setTopProducts(topProducts);

        // Customer statistics
        Long activeCustomers = orderRepository.countDistinctCustomers();
        LocalDateTime monthStart = YearMonth.now().atDay(1).atStartOfDay();
        LocalDateTime monthEnd = YearMonth.now().atEndOfMonth().atTime(23, 59, 59);
        Long newCustomersThisMonth = userRepository.countNewCustomers(monthStart, monthEnd);

        CustomerStatsResponse customerStats = new CustomerStatsResponse(
                response.getTotalCustomers(),
                newCustomersThisMonth,
                activeCustomers);
        response.setCustomerStats(customerStats);

        return response;
    }
}
