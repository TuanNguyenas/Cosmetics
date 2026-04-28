package com.cosmetics.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.awt.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
public class ProductResponse {
    private Long productId;
    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private BigDecimal discountedPrice;
    private Integer discountPercentage;
    private int remainingQuantity;
    private String thumbnail;
    private List<ImageResponse> images;
}
