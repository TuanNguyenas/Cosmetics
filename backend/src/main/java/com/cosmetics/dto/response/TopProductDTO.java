package com.cosmetics.dto.response;

import java.math.BigDecimal;

public class TopProductDTO {
    private Long productId;
    private String productName;
    private Long totalSold;

    // Constructor cần trùng với query JPQL
    public TopProductDTO(Long productId, String productName, Long totalSold) {
        this.productId = productId;
        this.productName = productName;
        this.totalSold = totalSold;
    }

    // Getters
    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Long getTotalSold() {
        return totalSold;
    }
}
