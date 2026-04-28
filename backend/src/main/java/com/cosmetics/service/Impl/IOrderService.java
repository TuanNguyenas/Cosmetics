package com.cosmetics.service.Impl;

import com.cosmetics.dto.response.OrderResponse;
import com.cosmetics.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface IOrderService {
    Page<com.cosmetics.dto.response.OrderResponse> getOrdersByStatus(OrderStatus status, Pageable pageable);

    Page<com.cosmetics.dto.response.OrderResponse> getUserOrders(Long userId, OrderStatus status, Pageable pageable);

    OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus);

    OrderResponse updateOrderStatusByUser(Long orderId, OrderStatus newStatus, Long userId);
}
