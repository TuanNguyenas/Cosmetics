package com.cosmetics.listener;

import com.cosmetics.event.CartChangedEvent;
import com.cosmetics.service.CartProductService;
import com.cosmetics.dto.response.GetCartProductResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class CartEventListener {
    
    private final SimpMessagingTemplate messagingTemplate;
    private final CartProductService cartProductService;
    
    @EventListener
    @Async
    public void handleCartChangedEvent(CartChangedEvent event) {
        log.info("Processing cart changed event - Type: {}, CartProductId: {}, CartToken: {}, UserId: {}", 
                event.getChangeType(), event.getCartProductId(), event.getCartToken(), event.getUserId());
        
        try {
            // Get updated cart data
            Map<Long, GetCartProductResponse> cartData = cartProductService.getCartProducts(
                event.getCartToken(), 
                event.getUserId()
            );
            
            // Create WebSocket message payload
            CartUpdateMessage message = CartUpdateMessage.builder()
                .type(event.getChangeType())
                .cartProductId(event.getCartProductId())
                .cart(cartData)
                .build();
            
            // Send to appropriate WebSocket destinations
            if (event.getUserId() != null) {
                // Send to authenticated user
                messagingTemplate.convertAndSendToUser(
                    event.getUserId().toString(), 
                    "/topic/cart-updates", 
                    message
                );
                log.info("Sent cart update to user: {}", event.getUserId());
            }
            
            if (event.getCartToken() != null) {
                // Send to cart token-based session
                String tokenDestination = "/topic/cart-updates/" + event.getCartToken();
                messagingTemplate.convertAndSend(tokenDestination, message);
                log.info("Sent cart update to token: {}", event.getCartToken());
            }
            
        } catch (Exception e) {
            log.error("Failed to process cart changed event", e);
        }
    }
    
    // Inner class for WebSocket message structure
    public static class CartUpdateMessage {
        private String type;
        private Long cartProductId;
        private Map<Long, GetCartProductResponse> cart;
        
        public static CartUpdateMessageBuilder builder() {
            return new CartUpdateMessageBuilder();
        }
        
        public static class CartUpdateMessageBuilder {
            private String type;
            private Long cartProductId;
            private Map<Long, GetCartProductResponse> cart;
            
            public CartUpdateMessageBuilder type(String type) {
                this.type = type;
                return this;
            }
            
            public CartUpdateMessageBuilder cartProductId(Long cartProductId) {
                this.cartProductId = cartProductId;
                return this;
            }
            
            public CartUpdateMessageBuilder cart(Map<Long, GetCartProductResponse> cart) {
                this.cart = cart;
                return this;
            }
            
            public CartUpdateMessage build() {
                CartUpdateMessage message = new CartUpdateMessage();
                message.type = this.type;
                message.cartProductId = this.cartProductId;
                message.cart = this.cart;
                return message;
            }
        }
        
        // Getters
        public String getType() { return type; }
        public Long getCartProductId() { return cartProductId; }
        public Map<Long, GetCartProductResponse> getCart() { return cart; }
    }
}