package com.cosmetics.service;

import com.cosmetics.dto.*;
import com.cosmetics.dto.request.CreateOrderRequest;
import com.cosmetics.dto.response.OrderItemResponse;
import com.cosmetics.dto.response.OrderResponse;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.enums.PaymentMethod;
import com.cosmetics.exception.ResourceNotFoundException;
import com.cosmetics.model.order.Order;
import com.cosmetics.model.order.OrderItem;
import com.cosmetics.model.product.Product;
import com.cosmetics.model.cart.CartProduct;

import com.cosmetics.repository.order.OrderRepository;
import com.cosmetics.repository.cart.CartProductRepository;
import com.cosmetics.repository.order.OrderItemRepository;

import com.cosmetics.enums.CartProductStatus;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final OrderRepository orderRepository;
    private final CartProductRepository cartProductRepository;
    private final ModelMapper modelMapper;
    private final VNPayService vnpayService;
    private final WebSocketService webSocketService;
    private final OrderItemRepository orderItemRepository;
    private final OrderService orderService;  // ✅ THÊM dependency này
    
    // Standard shipping fee
    private static final BigDecimal SHIPPING_FEE = new BigDecimal("30000.00"); // 30,000 VND

    /**
     * Get all available payment methods with fees and descriptions
     */
    public List<PaymentMethodDto> getAvailablePaymentMethods() {
        return Arrays.stream(PaymentMethod.values())
                .map(PaymentMethodDto::new)
                .collect(Collectors.toList());
    }

    /**
     * Create a new order with payment method
     */
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        // Validate products and quantities only, do not create OrderItem yet
        List<Product> products = new ArrayList<>();
        List<CartProduct> cartProducts = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        Long userId = request.getUserId();
        if (userId != null) {
            cartProducts = cartProductRepository.findByUserIdAndStatus(userId, CartProductStatus.ACTIVE);
        } else {
            String cartToken = request.getCartToken();
            cartProducts = cartProductRepository.findByCartTokenAndStatus(cartToken, CartProductStatus.ACTIVE);
        }

        // Get products list
        for (CartProduct cartProduct : cartProducts) {
            Product product = cartProduct.getProduct();
            products.add(product);
        }

        // ✅ SỬA: Calculate totalAmount với giá đã giảm
        for (CartProduct cartProduct : cartProducts) {
            Product product = cartProduct.getProduct();
            int quantity = cartProduct.getQuantity();
            
            // ✅ Tính giá sau giảm cho từng sản phẩm
            BigDecimal finalPrice = orderService.calculateFinalPrice(
                product.getProductId(), 
                product.getPrice()
            );
            
            totalAmount = totalAmount.add(finalPrice.multiply(BigDecimal.valueOf(quantity)));
        }

        // Create and save order first (without items)
        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUserId(request.getUserId());
        order.setCustomerName(request.getCustomerName());
        order.setCustomerPhone(request.getCustomerPhone());
        order.setCustomerEmail(request.getCustomerEmail());
        order.setShippingAddress(request.getShippingAddress());
        order.setNotes(request.getNotes());
        order.setTotalAmount(totalAmount);
        order.setShippingFee(SHIPPING_FEE);
        order.setTransactionFee(BigDecimal.valueOf(request.getPaymentMethod().getTransactionFee()));
        order.setPaymentMethod(request.getPaymentMethod());
        order.setStatus(OrderStatus.PENDING);

        // Calculate final amount
        order.calculateFinalAmount();

        // Save order to generate orderId
        order = orderRepository.save(order);

        // ✅ SỬA: Create and save OrderItems với giá đã giảm
        List<OrderItem> orderItems = new ArrayList<>();
        for (int i = 0; i < cartProducts.size(); i++) {
            Product product = products.get(i);
            int quantity = cartProducts.get(i).getQuantity();
            
            // ✅ Tính giá sau giảm
            BigDecimal finalPrice = orderService.calculateFinalPrice(
                product.getProductId(), 
                product.getPrice()
            );
            
            OrderItem orderItem = new OrderItem(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(quantity);
            orderItem.setOriginalPrice(product.getPrice());  // ✅ Giá gốc
            orderItem.setUnitPrice(finalPrice);              // ✅ Giá đã giảm
            orderItem.calculateTotalPrice();                  // total = finalPrice × quantity
            
            orderItemRepository.save(orderItem);
            orderItems.add(orderItem);
        }

        // Update order with items and save again
        order.setOrderItems(orderItems);
        order = orderRepository.save(order);

        // Clear cart items after order creation
        cartProductRepository.deleteAll(cartProducts);

        return mapToOrderResponse(order);
    }

    /**
     * Get order by ID
     */
    public OrderResponse getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với ID: " + orderId));
        return mapToOrderResponse(order);
    }

    /**
     * Get order by order number
     */
    public OrderResponse getOrderByNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với mã: " + orderNumber));
        return mapToOrderResponse(order);
    }

    /**
     * Get orders by user
     */
    public List<OrderResponse> getOrdersByUserId(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return orders.stream()
                .map(this::mapToOrderResponse)
                .collect(Collectors.toList());
    }

    /**
     * Update order status
     */
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với ID: " + orderId));

        order.setStatus(status);
        order = orderRepository.save(order);

        return mapToOrderResponse(order);
    }

    // Private helper methods

    private String generateOrderNumber() {
        String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String prefix = "ORD" + today;
        int sequence = 1;
        String orderNumber;
        do {
            orderNumber = prefix + String.format("%04d", sequence);
            sequence++;
        } while (orderRepository.findByOrderNumber(orderNumber).isPresent());
        return orderNumber;
    }

    private OrderResponse mapToOrderResponse(Order order) {
        OrderResponse response = modelMapper.map(order, OrderResponse.class);
        response.setPaymentMethodDisplayName(order.getPaymentMethod().getDisplayName());
        response.setStatusDisplayName(order.getStatus().getDisplayName());

        // Map order items
        if (order.getOrderItems() != null) {
            List<OrderItemResponse> itemResponses = order.getOrderItems().stream()
                    .map(this::mapToOrderItemResponse)
                    .collect(Collectors.toList());
            response.setItems(itemResponses);
        }

        return response;
    }

    private OrderItemResponse mapToOrderItemResponse(OrderItem orderItem) {
        OrderItemResponse response = new OrderItemResponse();
        response.setId(orderItem.getId());
        response.setProductId(orderItem.getProduct().getProductId());
        response.setProductName(orderItem.getProduct().getName());
        // response.setProductImage(orderItem.getProduct().getImageUrl()); // Adjust based on your Product model
        response.setQuantity(orderItem.getQuantity());
        response.setUnitPrice(orderItem.getUnitPrice());
        response.setTotalPrice(orderItem.getTotalPrice());

        return response;
    }

    @Transactional
    public Map<String, Object> createVNPayPayment(CreateOrderRequest request, String ipAddress) {
        // === 1. Get cart products ===
        List<Product> products = new ArrayList<>();
        List<CartProduct> cartProducts = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        Long userId = request.getUserId();
        if (userId != null) {
            cartProducts = cartProductRepository.findByUserIdAndStatus(userId, CartProductStatus.ACTIVE);
        } else {
            String cartToken = request.getCartToken();
            cartProducts = cartProductRepository.findByCartTokenAndStatus(cartToken, CartProductStatus.ACTIVE);
        }

        // Get products list
        for (CartProduct cartProduct : cartProducts) {
            Product product = cartProduct.getProduct();
            products.add(product);
        }

        // ✅ SỬA: Calculate totalAmount với giá đã giảm
        for (CartProduct cartProduct : cartProducts) {
            Product product = cartProduct.getProduct();
            int quantity = cartProduct.getQuantity();
            
            // ✅ Tính giá sau giảm
            BigDecimal finalPrice = orderService.calculateFinalPrice(
                product.getProductId(), 
                product.getPrice()
            );
            
            totalAmount = totalAmount.add(finalPrice.multiply(BigDecimal.valueOf(quantity)));
        }

        // === 2. Tạo Order ===
        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUserId(request.getUserId());
        order.setCustomerName(request.getCustomerName());
        order.setCustomerPhone(request.getCustomerPhone());
        order.setCustomerEmail(request.getCustomerEmail());
        order.setShippingAddress(request.getShippingAddress());
        order.setNotes(request.getNotes());
        order.setTotalAmount(totalAmount);
        order.setShippingFee(SHIPPING_FEE);
        order.setTransactionFee(BigDecimal.valueOf(request.getPaymentMethod().getTransactionFee()));
        order.setPaymentMethod(request.getPaymentMethod());
        order.setStatus(OrderStatus.PENDING);
        order.calculateFinalAmount();

        // === 3. Save order to generate orderId ===
        order = orderRepository.save(order);

        // ✅ SỬA: Create and save OrderItems với giá đã giảm
        List<OrderItem> orderItems = new ArrayList<>();
        for (int i = 0; i < cartProducts.size(); i++) {
            Product product = products.get(i);
            int quantity = cartProducts.get(i).getQuantity();
            
            // ✅ Tính giá sau giảm
            BigDecimal finalPrice = orderService.calculateFinalPrice(
                product.getProductId(), 
                product.getPrice()
            );
            
            OrderItem orderItem = new OrderItem(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(quantity);
            orderItem.setOriginalPrice(product.getPrice());  // ✅ Giá gốc
            orderItem.setUnitPrice(finalPrice);              // ✅ Giá đã giảm
            orderItem.calculateTotalPrice();                  // total = finalPrice × quantity
            
            orderItemRepository.save(orderItem);
            orderItems.add(orderItem);
        }

        // Update order with items and save again
        order.setOrderItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        // === 5. Clear cart items after order creation ===
        cartProductRepository.deleteAll(cartProducts);

        // === 6. Tạo URL VNPay ===
        String payUrl;
        try {
            payUrl = vnpayService.createPaymentUrl(savedOrder, ipAddress);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi tạo URL VNPay: " + e.getMessage(), e);
        }

        // === 7. Trả về ===
        Map<String, Object> result = new HashMap<>();
        result.put("orderId", savedOrder.getId());
        result.put("orderNumber", savedOrder.getOrderNumber());
        result.put("payUrl", payUrl);

        return result;
    }

    @Transactional
    public void handleVNPayIpn(Map<String, String> params) throws Exception {
        String orderNumber = params.get("vnp_TxnRef"); // ← orderNumber, không phải id
        String responseCode = params.get("vnp_ResponseCode");
        String secureHash = params.get("vnp_SecureHash");

        if (!vnpayService.verifySignature(params, secureHash)) {
            throw new RuntimeException("Chữ ký VNPay không hợp lệ");
        }

        // DÙNG findByOrderNumber
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + orderNumber));

        if ("00".equals(responseCode)) {
            order.setStatus(OrderStatus.PAID);
        } else {
            order.setStatus(OrderStatus.FAILED);
        }
        orderRepository.save(order);

        webSocketService.notifyOrderUpdate(order.getId(), order.getStatus().name());
    }

    public boolean handleVNPayReturn(Map<String, String> params) {
        try {
            handleVNPayIpn(params);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public Map<String, Object> getPaymentStatus(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + orderNumber));

        Map<String, Object> status = new HashMap<>();
        status.put("orderNumber", order.getOrderNumber());
        status.put("status", order.getStatus().name());
        status.put("isPaid", order.getStatus() == OrderStatus.PAID);
        status.put("isFailed", order.getStatus() == OrderStatus.FAILED);
        status.put("amount", order.getFinalAmount());
        status.put("paymentMethod", order.getPaymentMethod().name());

        return status;
    }
}