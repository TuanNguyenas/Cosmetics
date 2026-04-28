package com.cosmetics.controller;

import com.cosmetics.dto.*;
import com.cosmetics.dto.request.CreateOrderRequest;
import com.cosmetics.dto.response.OrderResponse;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.enums.PaymentMethod;
import com.cosmetics.service.PaymentService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("${api.prefix}/payment")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    /**
     * Get all available payment methods
     */
    @GetMapping("/methods")
    public ResponseEntity<Map<String, Object>> getPaymentMethods() {
        try {
            List<PaymentMethodDto> methods = paymentService.getAvailablePaymentMethods();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Lấy danh sách phương thức thanh toán thành công");
            response.put("data", methods);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi khi lấy danh sách phương thức thanh toán: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Create a new order with conditional VNPay integration
     * If payment method is VNPAY, redirect to VNPay payment URL
     * Otherwise, use traditional order creation flow
     */
    @PostMapping("/orders")
    public ResponseEntity<Map<String, Object>> createOrder(
            @RequestBody @Valid CreateOrderRequest request,
            HttpServletRequest httpRequest) {
        try {
            // Check if payment method is VNPAY
            if ((request.getPaymentMethod()) == PaymentMethod.VNPAY) {
                // Use VNPay payment flow
                String ipAddress = getClientIp(httpRequest);
                Map<String, Object> vnpayResult = paymentService.createVNPayPayment(request, ipAddress);

                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Tạo link thanh toán VNPay thành công");
                response.put("data", vnpayResult);
                response.put("requiresRedirect", true);

                return ResponseEntity.status(HttpStatus.CREATED).body(response);
            } else {
                // Traditional order creation (COD, Bank Transfer, etc.)
                OrderResponse order = paymentService.createOrder(request);

                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Tạo đơn hàng thành công");
                response.put("data", order);
                response.put("requiresRedirect", false);

                return ResponseEntity.status(HttpStatus.CREATED).body(response);
            }
        } catch (IllegalArgumentException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Dữ liệu không hợp lệ: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi khi tạo đơn hàng: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Get client IP address from request
     */
    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }

        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        }

        return request.getRemoteAddr();
    }

    /**
     * Get order by ID
     */
    @GetMapping("/orders/{orderId}")
    public ResponseEntity<Map<String, Object>> getOrder(@PathVariable Long orderId) {
        try {
            OrderResponse order = paymentService.getOrderById(orderId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Lấy thông tin đơn hàng thành công");
            response.put("data", order);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi khi lấy thông tin đơn hàng: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Get order by order number
     */
    @GetMapping("/orders/number/{orderNumber}")
    public ResponseEntity<Map<String, Object>> getOrderByNumber(@PathVariable String orderNumber) {
        try {
            OrderResponse order = paymentService.getOrderByNumber(orderNumber);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Lấy thông tin đơn hàng thành công");
            response.put("data", order);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi khi lấy thông tin đơn hàng: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Get orders by user
     */
    @GetMapping("/orders/user/{userId}")
    public ResponseEntity<Map<String, Object>> getOrdersByUser(@PathVariable Long userId) {
        try {
            List<OrderResponse> orders = paymentService.getOrdersByUserId(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Lấy danh sách đơn hàng thành công");
            response.put("data", orders);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi khi lấy danh sách đơn hàng: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Update order status (for admin)
     */
    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<Map<String, Object>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus status) {
        try {
            OrderResponse order = paymentService.updateOrderStatus(orderId, status);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Cập nhật trạng thái đơn hàng thành công");
            response.put("data", order);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Lỗi khi cập nhật trạng thái đơn hàng: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }

    /**
     * Create VNPay payment URL
     */
    @PostMapping("/vnpay/create")
    public ResponseEntity<Map<String, Object>> createVNPayPayment(
            @RequestBody @Valid CreateOrderRequest request,
            HttpServletRequest httpRequest) {
        try {
            Map<String, Object> result = paymentService.createVNPayPayment(request,
                    httpRequest.getRemoteAddr());
            return buildSuccessResponse("Tạo link VNPay thành công", result);
        } catch (Exception e) {
            return buildErrorResponse("Lỗi: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * VNPay IPN (Instant Payment Notification) handler
     */
    @PostMapping("/vnpay/ipn")
    public ResponseEntity<Map<String, String>> vnpayIpn(@RequestParam Map<String, String> params) {
        try {
            paymentService.handleVNPayIpn(params);
            return ResponseEntity.ok(Map.of("RspCode", "00", "Message", "Success"));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("RspCode", "99", "Message", e.getMessage()));
        }
    }

    /**
     * Check payment status by order number
     */
    @GetMapping("/status/{orderNumber}")
    public ResponseEntity<Map<String, Object>> checkPaymentStatus(@PathVariable String orderNumber) {
        try {
            Map<String, Object> status = paymentService.getPaymentStatus(orderNumber);
            return buildSuccessResponse("Lấy trạng thái thành công", status);
        } catch (Exception e) {
            return buildErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    /**
     * VNPay return URL handler
     */
    @GetMapping("/vnpay/return")
    public ResponseEntity<Map<String, Object>> vnpayReturn(@RequestParam Map<String, String> params) {
        try {
            boolean success = paymentService.handleVNPayReturn(params);
            return buildSuccessResponse(success ? "Thành công" : "Thất bại", Map.of("success", success));
        } catch (Exception e) {
            return buildErrorResponse(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    private ResponseEntity<Map<String, Object>> buildSuccessResponse(String message, Object data) {
        return buildSuccessResponse(message, data, HttpStatus.OK);
    }

    private ResponseEntity<Map<String, Object>> buildSuccessResponse(String message, Object data, HttpStatus status) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", message);
        response.put("data", data);
        return ResponseEntity.status(status).body(response);
    }

    private ResponseEntity<Map<String, Object>> buildErrorResponse(String message, HttpStatus status) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("message", message);
        return ResponseEntity.status(status).body(response);
    }
}
