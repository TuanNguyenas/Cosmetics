package com.cosmetics.controller;

import com.cosmetics.dto.response.OrderResponse;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.service.Impl.auth.CustomUserDetails;
import com.cosmetics.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("${api.prefix}/orders")
@RequiredArgsConstructor
public class OrderController {
    private final OrderService orderService;

    @GetMapping
    public Page<OrderResponse> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status) {
        OrderStatus orderStatus = null;
        try {
            if (status != null && !status.isBlank()) {
                orderStatus = OrderStatus.valueOf(status.toUpperCase());
            }
        } catch (IllegalArgumentException e) {
            // bỏ qua nếu status không hợp lệ
        }

        return orderService.getOrdersByStatus(orderStatus, PageRequest.of(page, size));
    }

    @GetMapping("/user/{userId}/orders")
    public ResponseEntity<Page<OrderResponse>> getUserOrders(
            @PathVariable Long userId,
            @RequestParam(required = false) OrderStatus status,
            Pageable pageable) {

        Page<OrderResponse> orders = orderService.getUserOrders(userId, status, pageable);
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam String status,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        // Parse status string thành OrderStatus enum
        OrderStatus orderStatus;
        try {
            orderStatus = OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid order status: " + status);
        }

        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User ID is required");
        }

        Long userId = userDetails.getId();
        System.out.println("[OrderController] Update order status - orderId: " + orderId + ", status: " + orderStatus
                + ", userId from JWT: " + userId);


        try {
            System.out.println("[OrderController] Calling orderService.updateOrderStatusByUser - orderId: " + orderId 
                    + ", status: " + orderStatus + ", userId: " + userId);
            OrderResponse updatedOrder = orderService.updateOrderStatusByUser(orderId, orderStatus, userId);
            return ResponseEntity.ok(updatedOrder);
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            System.out.println("[OrderController] Error: " + msg);
            if (msg.contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(msg);
            } else if (msg.contains("permission") || msg.contains("Only admins")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(msg);
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(msg);
            }
        }
    }

}
