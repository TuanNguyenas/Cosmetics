package com.cosmetics.service;

import com.cosmetics.dto.response.TopProductDTO;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.repository.order.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final OrderItemRepository orderItemRepository;

    public List<TopProductDTO> getTopSellingProducts(int limit) {

        List<OrderStatus> validStatuses = List.of(
                OrderStatus.CONFIRMED,
                OrderStatus.PROCESSING,
                OrderStatus.SHIPPED,
                OrderStatus.DELIVERED,
                OrderStatus.PAID
        );

        List<TopProductDTO> results =
                orderItemRepository.findTopSellingProducts(validStatuses);

        if (limit > 0 && results.size() > limit) {
            return results.subList(0, limit);
        }

        return results;
    }
}
