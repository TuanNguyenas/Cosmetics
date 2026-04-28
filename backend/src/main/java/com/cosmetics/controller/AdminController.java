package com.cosmetics.controller;

import com.cosmetics.dto.response.TopProductDTO;
import com.cosmetics.dto.response.UserResponse;
import com.cosmetics.enums.CustomerStatus;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.model.auth.User;
import com.cosmetics.repository.auth.UserRepository;
import com.cosmetics.service.AnalyticsService;
import com.cosmetics.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("${api.prefix}/admin") // gộp chung dưới /api/v1/admin
@RequiredArgsConstructor
public class AdminController {

    private final OrderService orderService;
    private final AnalyticsService analyticsService;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    // ================= Order Endpoints =================

    @GetMapping("/orders/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<OrderStatus, Long>> getOrderStatistics() {
        Map<OrderStatus, Long> stats = orderService.getOrderStatistics();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        OrderStatus orderStatus = null;
        try {
            if (status != null && !status.isBlank()) {
                orderStatus = OrderStatus.valueOf(status.toUpperCase());
            }
        } catch (IllegalArgumentException e) {
            // nếu status không hợp lệ, giữ null để lấy tất cả
        }

        // Sắp xếp theo thời gian tạo mới nhất (DESC)
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(
                orderService.getOrdersByStatus(orderStatus, pageRequest));
    }

    @PutMapping("/orders/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus status) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, status));
    }

    // ================= Analytics Endpoints =================

    @GetMapping("/statistics/top-products")
    @PreAuthorize("hasRole('ADMIN')")
    public List<TopProductDTO> getTopProducts(@RequestParam(defaultValue = "5") int limit) {
        return analyticsService.getTopSellingProducts(limit);
    }

    // ================= User/Customer Endpoints =================

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<UserResponse>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String username) {
        // Sắp xếp theo ID giảm dần (mới nhất trước)
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));

        Page<User> userPage;
        if (username != null && !username.isBlank()) {
            userPage = userRepository.findByUsernameContainingIgnoreCase(username.trim(), pageable);
        } else {
            userPage = userRepository.findAll(pageable);
        }

        Page<UserResponse> userResponsePage = userPage.map(user -> modelMapper.map(user, UserResponse.class));
        return ResponseEntity.ok(userResponsePage);
    }

    @GetMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        UserResponse userResponse = modelMapper.map(user, UserResponse.class);
        return ResponseEntity.ok(userResponse);
    }

    @PutMapping("/users/{userId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> updateUserStatus(
            @PathVariable Long userId,
            @RequestParam CustomerStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        user.setStatus(status);
        User savedUser = userRepository.save(user);

        UserResponse response = modelMapper.map(savedUser, UserResponse.class);
        return ResponseEntity.ok(response);
    }
}
