package com.cosmetics.repository.order;

import com.cosmetics.dto.response.TopProductDTO;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.model.order.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
        List<OrderItem> findByOrderId(Long orderId);

        // Top revenue products
        @Query("SELECT oi.product.id as productId, oi.product.name as productName, " +
                        "SUM(oi.quantity) as totalQuantity, SUM(oi.quantity * oi.unitPrice) as totalRevenue " +
                        "FROM OrderItem oi JOIN oi.order o " +
                        "WHERE o.createdAt BETWEEN :startDate AND :endDate " +
                        "GROUP BY oi.product.id, oi.product.name " +
                        "ORDER BY totalRevenue DESC")
        List<Object[]> findTopRevenueProducts(@Param("startDate") LocalDateTime startDate,
                        @Param("endDate") LocalDateTime endDate);

        @Query("""
                        SELECT new com.cosmetics.dto.response.TopProductDTO(
                            oi.product.productId,
                            oi.product.name,
                            SUM(oi.quantity)
                        )
                        FROM OrderItem oi
                        WHERE oi.order.status IN :validStatuses
                        GROUP BY oi.product.productId, oi.product.name
                        ORDER BY SUM(oi.quantity) DESC
                        """)
        List<TopProductDTO> findTopSellingProducts(
                        @Param("validStatuses") List<OrderStatus> validStatuses);

        @Query("""
                        SELECT CASE WHEN COUNT(oi) > 0 THEN TRUE ELSE FALSE END
                        FROM OrderItem oi
                        WHERE oi.product.productId = :productId
                          AND oi.order.userId = :userId
                          AND oi.order.status IN :statuses
                        """)
        boolean existsByProductAndUserInStatuses(
                        @Param("productId") Long productId,
                        @Param("userId") Long userId,
                        @Param("statuses") List<OrderStatus> statuses);
}