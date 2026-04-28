package com.cosmetics.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
public class ProductFilterResponse {
    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private String thumbnail;
}
