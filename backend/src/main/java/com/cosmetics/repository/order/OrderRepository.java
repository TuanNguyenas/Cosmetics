package com.cosmetics.repository.order;

import com.cosmetics.model.order.Order;
import com.cosmetics.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

        Optional<Order> findByOrderNumber(String orderNumber);

        List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

        List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);

        @Query("SELECT o FROM Order o WHERE o.userId = :userId AND o.status = :status ORDER BY o.createdAt DESC")
        List<Order> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") OrderStatus status);

        @Query("SELECT COUNT(o) FROM Order o WHERE o.orderNumber LIKE :prefix")
        Long countByOrderNumberPrefix(@Param("prefix") String prefix);

        @Query("SELECT COALESCE(MAX(o.id), 0) FROM Order o")
        Long findMaxId();

        @Query("SELECT COUNT(o) FROM Order o WHERE o.orderNumber LIKE :prefix%")
        Long countByOrderNumberStartingWith(@Param("prefix") String prefix);

        // Admin Dashboard Queries
        @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate")
        Long countOrdersByDateRange(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT COALESCE(SUM(o.finalAmount), 0.0) FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate")
        Double calculateRevenueByDateRange(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT COALESCE(SUM(o.finalAmount), 0.0) FROM Order o")
        Double calculateTotalRevenue();

        @Query("SELECT DATE(o.createdAt) as orderDate, COALESCE(SUM(o.finalAmount), 0.0) as revenue " +
                        "FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate " +
                        "GROUP BY DATE(o.createdAt) ORDER BY orderDate")
        List<Object[]> getDailyRevenue(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT DATE(o.createdAt) as orderDate, COUNT(o) as orderCount " +
                        "FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate " +
                        "GROUP BY DATE(o.createdAt) ORDER BY orderDate")
        List<Object[]> getDailyOrders(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT YEAR(o.createdAt) as year, MONTH(o.createdAt) as month, COALESCE(SUM(o.finalAmount), 0.0) as revenue "
                        +
                        "FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate " +
                        "GROUP BY YEAR(o.createdAt), MONTH(o.createdAt) ORDER BY year, month")
        List<Object[]> getMonthlyRevenue(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT YEAR(o.createdAt) as year, MONTH(o.createdAt) as month, COUNT(o) as orderCount " +
                        "FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate " +
                        "GROUP BY YEAR(o.createdAt), MONTH(o.createdAt) ORDER BY year, month")
        List<Object[]> getMonthlyOrders(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT COALESCE(AVG(o.finalAmount), 0.0) FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate")
        Double calculateAverageOrderValue(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("SELECT COUNT(DISTINCT o.userId) FROM Order o")
        Long countDistinctCustomers();

        @Query("SELECT o.status AS status, COUNT(o) AS count " +
                        "FROM Order o " +
                        "WHERE o.status IN ('CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED') " +
                        "GROUP BY o.status")
        List<OrderStatusCount> countOrdersByStatus();

        interface OrderStatusCount {
                OrderStatus getStatus();

                Long getCount();
        }

}
