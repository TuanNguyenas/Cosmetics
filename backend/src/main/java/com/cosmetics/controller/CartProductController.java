package com.cosmetics.controller;

import com.cosmetics.service.CartProductService;
import com.cosmetics.dto.request.CartProductRequest;
import com.cosmetics.dto.response.GetCartProductResponse;


import com.cosmetics.service.Impl.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;


import java.util.Map;

@RestController
@RequestMapping("${api.prefix}/cart-products")
@RequiredArgsConstructor
public class CartProductController {

    private final CartProductService cartProductService;

    // Create a cart product (anonymous or logged-in)
    @PostMapping
    public void createCartProduct(
            @RequestBody CartProductRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long userId = (userDetails != null) ? userDetails.getId() : request.getUserId();
        cartProductService.createCartProduct(
            userId,
            request.getProductId(),
            request.getQuantity(),
            request.getCartToken()
        );
    }


    // Get cart products (anonymous or logged-in)
    @GetMapping
    public Map<Long, GetCartProductResponse> getCartProducts(
            @RequestParam(required = false) String cartToken,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Long userId = (userDetails != null) ? userDetails.getId() : null;
        return cartProductService.getCartProducts(cartToken, userId);
    }


    // Update cart product quantity
    @PutMapping("/{cartProductId}")
    public void updateCartProductQuantity(
            @PathVariable Long cartProductId,
            @RequestParam int quantity 
    ) {
        cartProductService.updateCartProduct(cartProductId, quantity, null, null);
    }

    // Delete cart product
    @DeleteMapping("/{cartProductId}")
    public void deleteCartProduct(@PathVariable Long cartProductId) {
        cartProductService.deleteCartProduct(cartProductId);
    }

    // Generate cart token for anonymous users
    @GetMapping("/generate-unique-token")
    public String generateCartToken() {
        return cartProductService.generateCartToken();
    }

    // Set user id for cart products (when anonymous user logs in)
    @PostMapping("/set-user-id")
    public void setUserIdForCartProducts(
            @RequestParam String cartToken,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        if (userDetails != null) {
            cartProductService.setUserIdForCartProducts(cartToken, userDetails.getId());
        }
    }

}
