package com.cosmetics.service;

import com.cosmetics.model.product.Product;
import com.cosmetics.model.cart.CartProduct;
import com.cosmetics.repository.advertisement.AdvertisementRepository;
import com.cosmetics.repository.cart.CartProductRepository;
import com.cosmetics.repository.product.ProductRepository;
import com.cosmetics.dto.response.GetCartProductResponse;
import com.cosmetics.enums.CartProductStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.cosmetics.service.Impl.ICartProductService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.cosmetics.event.CartChangedEvent;

@Slf4j
@RequiredArgsConstructor
@Service
public class CartProductService implements ICartProductService {

    private final CartProductRepository cartProductRepository;
    private final ProductRepository productRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final AdvertisementRepository advertisementRepository;
    // private final WebSocketService webSocketService;

    @Override
    public void createCartProduct(Long userId, Long productId, int quantity, String cartToken) {
        
        Product product = productRepository.findByProductId(productId);
        if (product == null) {
            throw new IllegalArgumentException("Product not found with id: " + productId);
        }

        // Check remaining quantity before creating cart product
        if (product.getRemainingQuantity() < quantity) {
            throw new IllegalArgumentException("Not enough product in stock. Remaining: " + product.getRemainingQuantity());
        }

        CartProduct cartProduct;
        if (userId == null) {
            cartProduct = cartProductRepository.findByCartTokenAndProductAndStatus(cartToken, product, CartProductStatus.ACTIVE)
                    .orElse(null);
        } else {
            cartProduct = cartProductRepository.findByUserIdAndProductAndStatus(userId, product, CartProductStatus.ACTIVE)
                    .orElse(null);
            cartProduct = null; // Temporarily disable userId lookup to avoid duplicates
        }

        if (cartProduct != null) {
            // Update existing cart product quantity
            int newQuantity = cartProduct.getQuantity() + quantity;
            if (product.getRemainingQuantity() < newQuantity) {
                throw new IllegalArgumentException("Not enough product in stock. Remaining: " + product.getRemainingQuantity());
            }
            cartProduct.setQuantity(newQuantity);
            log.info("Updated existing cart product quantity to: {}", cartProduct.getQuantity());
        } else {
            cartProduct = new CartProduct();
            cartProduct.setProduct(product);
            cartProduct.setQuantity(quantity);
            cartProduct.setCartToken(cartToken);
            cartProduct.setUserId(userId);
            cartProduct.setStatus(CartProductStatus.ACTIVE);
        }

        // Save cart product first
        cartProductRepository.save(cartProduct);

        // Update product remaining_quantity and pending_quantity
        product.setRemainingQuantity(product.getRemainingQuantity() - quantity);
        product.setPendingQuantity(product.getPendingQuantity() + quantity);
        productRepository.save(product);

        if(cartToken == null)  cartToken = cartProduct.getCartToken();
        if(userId == null) userId = cartProduct.getUserId();

        eventPublisher.publishEvent(new CartChangedEvent(this, cartProduct.getId(), cartToken, userId, "created"));
    }

    @Override
    public Map<Long, GetCartProductResponse> getCartProducts(String cartToken, Long userId) {
        List<CartProduct> cartProducts;

        if (userId != null) {
            cartProducts = cartProductRepository.findByUserIdAndStatus(userId, CartProductStatus.ACTIVE);
        } else if (cartToken != null) {
            cartProducts = cartProductRepository.findByCartTokenAndStatus(cartToken, CartProductStatus.ACTIVE);
        } else {
            throw new IllegalArgumentException("Either userId or cartToken must be provided");
        }

        Map<Long, GetCartProductResponse> cartMap = new HashMap<>();
        for (CartProduct cartProduct : cartProducts) {
            Long key = cartProduct.getProduct().getProductId();
            GetCartProductResponse response = new GetCartProductResponse(
                    cartProduct.getId(),
                    cartProduct.getQuantity(),
                    userId,
                    cartToken,
                    cartProduct.getProduct().getProductId(),
                    cartProduct.getProduct().getName(),
                    cartProduct.getProduct().getThumbnail(),
                    cartProduct.getProduct().getPrice().intValue()
            );
            cartMap.put(key, response);
        }

        return cartMap;
    }

    @Override
    public void updateCartProduct(Long cartProductId, int quantity, String cartToken, Product product) {
        log.info("Updating cart product {} with quantity: {}", cartProductId, quantity);

        CartProduct cartProduct;
        if(cartProductId !=null){
            cartProduct = cartProductRepository.findById(cartProductId)
                .orElseThrow(() -> new IllegalArgumentException("Cart product not found"));
        } else {
            cartProduct = cartProductRepository.findByCartTokenAndProductAndStatus(cartToken, product, CartProductStatus.ACTIVE)
            .orElseThrow(() -> new IllegalArgumentException("Cart product not found"));
        }
        
        cartProduct.setQuantity(quantity);
        
        // Just save - entity listener will handle WebSocket notification
        cartProductRepository.save(cartProduct);

        if(cartToken == null)  cartToken = cartProduct.getCartToken();

        eventPublisher.publishEvent(new CartChangedEvent(this, cartProductId, cartToken, null, "updated"));

    }
    
    @Override
    public void removeCartProduct(Long cartProductId, String cartToken, Long userId) {
        log.info("Removing cart product: {}", cartProductId);
        
        // Just delete - entity listener will handle WebSocket notification
        cartProductRepository.deleteById(cartProductId);

        eventPublisher.publishEvent(new CartChangedEvent(this, cartProductId, cartToken, userId, "deleted"));
    }

    @Override
    public CartProduct findById(Long cartProductId) {
        return cartProductRepository.findById(cartProductId)
                .orElseThrow(() -> new IllegalArgumentException("Cart product not found with id: " + cartProductId));
    }

    @Override
    public void deleteCartProduct(Long cartProductId) {
        cartProductRepository.deleteById(cartProductId);
        eventPublisher.publishEvent(new CartChangedEvent(this, cartProductId, null, null, "deleted"));
    }

    @Override
    public String generateCartToken() {
        return java.util.UUID.randomUUID().toString();
    }

    @Override
    public void setUserIdForCartProducts(String cartToken, Long userId) {
        List<CartProduct> cartProducts = cartProductRepository.findByCartTokenAndStatus(cartToken, CartProductStatus.ACTIVE);
        for (CartProduct cartProduct : cartProducts) {
            cartProduct.setUserId(userId);
            cartProductRepository.save(cartProduct);
            eventPublisher.publishEvent(new CartChangedEvent(this, cartProduct.getId(), cartToken, userId, "updated"));
        }
    }
}
