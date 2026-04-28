package com.cosmetics.model.cart;

import com.cosmetics.model.product.Product;
import com.cosmetics.enums.CartProductStatus;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "cart_product")
public class CartProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "quantity")
    private int quantity;

    @Transient
    private int availableQuantity;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "cart_token") // For annonymous users
    private String cartToken;
    
    @Column(name = "user_id")
    private Long userId;

    @Column(name="status")
    private CartProductStatus status;
}

