package com.cosmetics.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CartProductRequest {
    private Long userId;
    private Long productId;
    private int quantity;
    private String cartToken;
}