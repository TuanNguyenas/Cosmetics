package com.cosmetics.repository.product;

import com.cosmetics.model.product.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Product findByProductId(Long id);
    List<Product> findByNameContainingIgnoreCase(String name);
    Page<Product> findByProductIdIn(List<Long> productIds, Pageable pageable);
}
