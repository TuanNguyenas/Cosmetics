package com.cosmetics.dto.request;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class ProductFilterRequest {
    private String name;
    private List<String> brand;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;

}
