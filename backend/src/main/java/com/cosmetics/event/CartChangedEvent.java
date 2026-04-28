package com.cosmetics.event;

import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class CartChangedEvent extends ApplicationEvent {
    private final Long cartProductId;
    private final String cartToken;
    private final Long userId;
    private final String changeType;

    public CartChangedEvent(Object source, Long cartProductId, String cartToken, Long userId, String changeType) {
        super(source);
        this.cartProductId = cartProductId;
        this.cartToken = cartToken;
        this.userId = userId;
        this.changeType = changeType;
    }
}