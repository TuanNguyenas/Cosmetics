package com.cosmetics.repository.advertisement;

import com.cosmetics.enums.AdvertisementStatus;
import com.cosmetics.model.advertisement.Advertisement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AdvertisementRepository extends JpaRepository<Advertisement, Long> {

    List<Advertisement> findByStatusOrderByCreatedAtDesc(AdvertisementStatus status);

    List<Advertisement> findAllByOrderByCreatedAtDesc();

    @Query("SELECT SUM(a.views) FROM Advertisement a")
    Long getTotalViews();

    @Query("SELECT SUM(a.clicks) FROM Advertisement a")
    Long getTotalClicks();

    @Query("SELECT COUNT(a) FROM Advertisement a WHERE a.status = 'ACTIVE'")
    Long countActiveAdvertisements();
    // Query tìm advertisement đang active cho 1 sản phẩm
    @Query("""
    SELECT a FROM Advertisement a
    WHERE a.product.productId = :productId 
    AND a.status = com.cosmetics.enums.AdvertisementStatus.ACTIVE
    AND :currentDate BETWEEN a.startDate AND a.endDate
    AND a.discountValue IS NOT NULL
""")
    Optional<Advertisement> findActiveAdvertisementByProductId(
        @Param("productId") Long productId,
        @Param("currentDate") LocalDate currentDate
    );
    List<Advertisement> findByProduct_ProductId(Long productId);
}