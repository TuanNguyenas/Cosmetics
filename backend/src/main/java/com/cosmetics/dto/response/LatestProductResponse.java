package com.cosmetics.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class LatestProductResponse {
    private Long productId;
    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private LocalDateTime createAt;
    private String thumbnail;
}
