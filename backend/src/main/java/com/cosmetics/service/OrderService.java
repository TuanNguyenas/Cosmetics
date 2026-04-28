package com.cosmetics.service;

import com.cosmetics.dto.response.OrderItemResponse;
import com.cosmetics.dto.response.OrderResponse;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.enums.DiscountType;
import com.cosmetics.model.order.Order;
import com.cosmetics.model.advertisement.Advertisement;
import com.cosmetics.repository.order.OrderRepository;
import com.cosmetics.repository.advertisement.AdvertisementRepository;
import com.cosmetics.service.Impl.IOrderService;
import jakarta.persistence.criteria.Predicate;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.math.BigDecimal; 
import java.math.RoundingMode;  
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class OrderService implements IOrderService {

    private final OrderRepository orderRepository;
    private final AdvertisementRepository advertisementRepository;
    // ---------------- Existing methods ----------------
    public BigDecimal calculateFinalPrice(Long productId, BigDecimal originalPrice) {
        LocalDate today = LocalDate.now();
        
        Optional<Advertisement> adOpt = advertisementRepository
            .findActiveAdvertisementByProductId(productId, today);
        
        if (adOpt.isEmpty()) {
            return originalPrice;  // Không có khuyến mãi
        }
        
        Advertisement ad = adOpt.get();
        BigDecimal finalPrice = originalPrice;
        
        if (ad.getDiscountValue() != null && ad.getDiscountValue().compareTo(BigDecimal.ZERO) > 0) {
            if (ad.getDiscountType() == DiscountType.PERCENTAGE) {
                // Giảm theo %
                BigDecimal discount = originalPrice
                    .multiply(ad.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                finalPrice = originalPrice.subtract(discount);
            } else if (ad.getDiscountType() == DiscountType.FIXED_AMOUNT) {
                // Giảm số tiền cố định
                finalPrice = originalPrice.subtract(ad.getDiscountValue());
                if (finalPrice.compareTo(BigDecimal.ZERO) < 0) {
                    finalPrice = BigDecimal.ZERO;
                }
            }
        }
        
        return finalPrice;
    }

    @Override
    public Page<OrderResponse> getOrdersByStatus(OrderStatus status, Pageable pageable) {
        Specification<Order> spec = (root, query, cb) -> {
            if (status != null) {
                return cb.equal(root.get("status"), status);
            }
            return cb.conjunction(); // không filter nếu không có status
        };

        // Sắp xếp theo ID giảm dần (mới nhất trước)
        // Nếu pageable đã có sort, kết hợp với sort theo ID DESC làm secondary sort
        Sort idSort = Sort.by(Sort.Direction.DESC, "id");
        Sort finalSort = pageable.getSort().isSorted()
                ? pageable.getSort().and(idSort)
                : idSort;

        Pageable sortedPageable = PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                finalSort);

        Page<Order> orderPage = orderRepository.findAll(spec, sortedPageable);
        return orderPage.map(this::convertToOrderResponse);
    }

    @Override
    public Page<OrderResponse> getUserOrders(Long userId, OrderStatus status, Pageable pageable) {
        Specification<Order> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("userId"), userId));
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Order> orderPage = orderRepository.findAll(spec, pageable);
        return orderPage.map(this::convertToOrderResponse);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

        OrderStatus oldStatus = order.getStatus();
        if (oldStatus == newStatus)
            return convertToOrderResponse(order);

        // Cập nhật tồn kho và xử lý trạng thái
        if (oldStatus == OrderStatus.PENDING
                && newStatus != OrderStatus.CANCELLED
                && newStatus != OrderStatus.REFUNDED) {
            for (var item : order.getOrderItems()) {
                var product = item.getProduct();
                int quantity = item.getQuantity();
                product.setPendingQuantity(product.getPendingQuantity() - quantity);
                if (newStatus == OrderStatus.SHIPPED || newStatus == OrderStatus.DELIVERED) {
                    product.setRemainingQuantity(product.getRemainingQuantity() - quantity);
                }
            }
        }

        if ((newStatus == OrderStatus.CANCELLED || newStatus == OrderStatus.REFUNDED)
                && oldStatus == OrderStatus.PENDING) {
            for (var item : order.getOrderItems()) {
                var product = item.getProduct();
                int quantity = item.getQuantity();
                product.setPendingQuantity(product.getPendingQuantity() - quantity);
                product.setRemainingQuantity(product.getRemainingQuantity() + quantity);
            }
        }

        order.setStatus(newStatus);
        orderRepository.save(order);
        return convertToOrderResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatusByUser(Long orderId, OrderStatus newStatus, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

        if (order.getUserId() == null || !order.getUserId().equals(userId)) {
            throw new RuntimeException("You do not have permission to update this order");
        }

        if (newStatus != OrderStatus.CANCELLED) {
            throw new RuntimeException("Users can only cancel orders. Only admins can update to other statuses.");
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new RuntimeException("Only orders with PENDING status can be cancelled");
        }

        return updateOrderStatus(orderId, newStatus);
    }

    // ---------------- New method for Task 7.3 ----------------
    public Map<OrderStatus, Long> getOrderStatistics() {
        List<OrderRepository.OrderStatusCount> stats = orderRepository.countOrdersByStatus();

        Map<OrderStatus, Long> result = new EnumMap<>(OrderStatus.class);
        result.put(OrderStatus.CONFIRMED, 0L);
        result.put(OrderStatus.SHIPPED, 0L);
        result.put(OrderStatus.DELIVERED, 0L);
        result.put(OrderStatus.CANCELLED, 0L);

        stats.forEach(s -> result.put(s.getStatus(), s.getCount()));
        return result;
    }

    // ---------------- Private helper ----------------
    private OrderResponse convertToOrderResponse(Order order) {
        OrderResponse dto = new OrderResponse();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setUserId(order.getUserId());
        dto.setCustomerName(order.getCustomerName());
        dto.setCustomerPhone(order.getCustomerPhone());
        dto.setCustomerEmail(order.getCustomerEmail());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setShippingFee(order.getShippingFee());
        dto.setTransactionFee(order.getTransactionFee());
        dto.setFinalAmount(order.getFinalAmount());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setPaymentMethodDisplayName(order.getPaymentMethod().getDisplayName());
        dto.setStatus(order.getStatus());
        dto.setStatusDisplayName(order.getStatus().getDisplayName());
        dto.setNotes(order.getNotes());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());

        List<OrderItemResponse> itemResponses = order.getOrderItems().stream().map(item -> {
            OrderItemResponse i = new OrderItemResponse();
            i.setId(item.getId());
            i.setProductId(item.getProduct().getProductId());
            i.setProductName(item.getProduct().getName());
            i.setProductImage(item.getProduct().getThumbnail());
            i.setQuantity(item.getQuantity());
            i.setUnitPrice(item.getUnitPrice());
            i.setTotalPrice(item.getTotalPrice());
            return i;
        }).toList();

        dto.setItems(itemResponses);
        return dto;
    }
}
