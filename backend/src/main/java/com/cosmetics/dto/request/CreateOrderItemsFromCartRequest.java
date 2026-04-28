package com.cosmetics.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CreateOrderItemsFromCartRequest {
    private Long userId;
    private String cartToken;
}
