package com.cosmetics.repository.cart;

import com.cosmetics.model.cart.CartProduct;
import com.cosmetics.model.product.Product;
import com.cosmetics.enums.CartProductStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartProductRepository extends JpaRepository<CartProduct, Long> {
    List<CartProduct> findByUserIdAndStatus(Long userId, CartProductStatus status);
    List<CartProduct> findByCartTokenAndStatus(String cartToken, CartProductStatus status);
    Optional<CartProduct> findByCartTokenAndProductAndStatus(String cartToken, Product product, CartProductStatus status);
    Optional<CartProduct> findByUserIdAndProductAndStatus(Long userId, Product product, CartProductStatus status);
}
