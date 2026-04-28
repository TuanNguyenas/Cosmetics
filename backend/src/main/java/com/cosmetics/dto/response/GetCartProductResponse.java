package com.cosmetics.dto.response;

import java.math.BigDecimal;

// import com.cosmetics.model.Product;

import lombok.Data;

@Data
public class GetCartProductResponse {
    private Long cartProductId;
    private int quantity;
    private Long userId;
    private String cartToken;

    // Product details
    private Long productId;
    private String name;
    private String thumbnail;
    private int productPrice;
    private BigDecimal discountedPrice;    // Giá sau giảm
    private Integer discountPercentage; // Phần trăm giảm giá, nếu có

    public GetCartProductResponse(Long cartProductId, int quantity, Long userId, String cartToken,
                                  Long productId, String name, String thumbnail, int productPrice) {
        this.cartProductId = cartProductId;
        this.quantity = quantity;
        this.userId = userId;
        this.cartToken = cartToken;
        this.productId = productId;
        this.name = name;
        this.thumbnail = thumbnail;
        this.productPrice = productPrice;
    }
}