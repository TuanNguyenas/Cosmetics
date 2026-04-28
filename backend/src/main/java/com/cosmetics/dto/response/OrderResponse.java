package com.cosmetics.dto.response;

import com.cosmetics.enums.OrderStatus;
import com.cosmetics.enums.PaymentMethod;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private Long userId;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private String shippingAddress;
    private BigDecimal totalAmount;
    private BigDecimal shippingFee;
    private BigDecimal transactionFee;
    private BigDecimal finalAmount;
    private PaymentMethod paymentMethod;
    private String paymentMethodDisplayName;
    private OrderStatus status;
    private String statusDisplayName;
    private String notes;
    private List<OrderItemResponse> items;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}