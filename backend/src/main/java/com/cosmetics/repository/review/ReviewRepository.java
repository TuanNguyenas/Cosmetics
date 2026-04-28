package com.cosmetics.repository.review;

import com.cosmetics.model.review.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProduct_ProductId(Long productId);

    Optional<Review> findByProduct_ProductIdAndUser_Id(Long productId, Long userId);

    boolean existsByProduct_ProductIdAndUser_Id(Long productId, Long userId);
}
