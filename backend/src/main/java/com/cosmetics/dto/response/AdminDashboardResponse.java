package com.cosmetics.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class AdminDashboardResponse {
    // Summary statistics
    private Long totalOrders;
    private Long totalCustomers;
    private Double totalRevenue;
    private Double revenueToday;
    private Double averageOrderValue;

    // Time-based trends
    private Map<String, Double> dailyRevenue;
    private Map<String, Long> dailyOrders;
    private List<Double> monthlyRevenue;
    private List<Long> monthlyOrders;

    // Top products
    private List<TopProductResponse> topProducts;

    // Customer statistics
    private CustomerStatsResponse customerStats;

    public long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public Double getRevenueToday() {
        return revenueToday;
    }

    public void setRevenueToday(Double revenueToday) {
        this.revenueToday = revenueToday;
    }

    public List<Double> getMonthlyRevenue() {
        return monthlyRevenue;
    }

    public void setMonthlyRevenue(List<Double> monthlyRevenue) {
        this.monthlyRevenue = monthlyRevenue;
    }

    public List<Long> getMonthlyOrders() {
        return monthlyOrders;
    }

    public void setMonthlyOrders(List<Long> monthlyOrders) {
        this.monthlyOrders = monthlyOrders;
    }
}
