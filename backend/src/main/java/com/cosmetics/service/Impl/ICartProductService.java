package com.cosmetics.service.Impl;

import java.util.Map;
import com.cosmetics.model.cart.CartProduct;
import com.cosmetics.dto.response.GetCartProductResponse;
import com.cosmetics.model.product.Product;


public interface ICartProductService {
    void createCartProduct(Long userId, Long productId, int quantity, String cartToken);
    Map<Long, GetCartProductResponse> getCartProducts(String cartToken, Long userId);
    void updateCartProduct(Long cartProductId, int quantity, String cartToken, Product product);
    void removeCartProduct(Long cartProductId, String cartToken, Long userId);
    CartProduct findById(Long cartProductId);
    void deleteCartProduct(Long cartProductId);
    String generateCartToken();
    void setUserIdForCartProducts(String cartToken, Long userId);
}
