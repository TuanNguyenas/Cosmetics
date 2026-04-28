package com.cosmetics.service;

import com.cosmetics.dto.response.TopProductDTO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

@SpringBootTest
public class AnalyticsServiceTest {

    @Autowired
    private AnalyticsService analyticsService;

    @Test
    public void testGetTopSellingProducts() {
        // Test với limit 5
        List<TopProductDTO> topProducts = analyticsService.getTopSellingProducts(5);

        // In kết quả ra console để kiểm tra
        System.out.println("=== TOP PRODUCTS ===");
        for (TopProductDTO product : topProducts) {
            System.out.printf("ID: %s | Name: %s | Sold: %d%n",
                    product.getProductId(),
                    product.getProductName(),
                    product.getTotalSold());
        }

        // Kiểm tra không rỗng
        assert !topProducts.isEmpty();
    }
}
