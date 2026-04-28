package com.cosmetics.service;

import com.cosmetics.dto.request.*;
import com.cosmetics.dto.response.*;
import com.cosmetics.enums.DiscountType;
import com.cosmetics.enums.AdvertisementStatus;
import com.cosmetics.model.advertisement.Advertisement;
import com.cosmetics.model.product.Product;
import com.cosmetics.repository.advertisement.AdvertisementRepository;
import com.cosmetics.repository.product.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvertisementService {

    private final AdvertisementRepository advertisementRepository;
    private final ProductRepository productRepository;
    private final CloudinaryService cloudinaryService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    /**
     * Tạo advertisement mới
     */
   @Transactional
public AdvertisementResponse createAdvertisement(AdvertisementRequest request, MultipartFile banner) throws IOException {
    // Validate dates
    validateDates(request.getStartDate(), request.getEndDate());

    // Find product
    Product product = productRepository.findById(request.getProductId())
        .orElseThrow(() -> new IllegalArgumentException("Product not found with ID: " + request.getProductId()));

    // Upload banner
    Map<String, String> uploadResult = cloudinaryService.uploadImage(banner, "advertisements");

    // Create advertisement
    Advertisement advertisement = Advertisement.builder()
        .title(request.getTitle())
        .product(product)
        .description(request.getDescription())
        .startDate(request.getStartDate())
        .endDate(request.getEndDate())
        .bannerUrl(uploadResult.get("url"))
        .bannerPublicId(uploadResult.get("publicId"))
        .discountType(request.getDiscountType() != null ? 
            DiscountType.valueOf(request.getDiscountType()) : null)  // ← THÊM
        .discountValue(request.getDiscountValue())                                   // ← THÊM
        .build();

    Advertisement saved = advertisementRepository.save(advertisement);
    log.info("Advertisement created successfully: {}", saved.getId());

    return toResponse(saved);
}

    /**
     * Update advertisement
     */
    @Transactional
public AdvertisementResponse updateAdvertisement(Long id, AdvertisementRequest request, MultipartFile banner) throws IOException {
    Advertisement advertisement = advertisementRepository.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Advertisement not found with ID: " + id));

    // Validate dates
    validateDates(request.getStartDate(), request.getEndDate());

    // Find product
    Product product = productRepository.findById(request.getProductId())
        .orElseThrow(() -> new IllegalArgumentException("Product not found with ID: " + request.getProductId()));

    // Update fields
    advertisement.setTitle(request.getTitle());
    advertisement.setProduct(product);
    advertisement.setDescription(request.getDescription());
    advertisement.setStartDate(request.getStartDate());
    advertisement.setEndDate(request.getEndDate());
    
    
    advertisement.setDiscountType(request.getDiscountType() != null ? 
        DiscountType.valueOf(request.getDiscountType()) : null);
    advertisement.setDiscountValue(request.getDiscountValue());

    // Update banner if provided
    if (banner != null && !banner.isEmpty()) {
        // Delete old banner
        cloudinaryService.deleteImage(advertisement.getBannerPublicId());

        // Upload new banner
        Map<String, String> uploadResult = cloudinaryService.uploadImage(banner, "advertisements");
        advertisement.setBannerUrl(uploadResult.get("url"));
        advertisement.setBannerPublicId(uploadResult.get("publicId"));
    }

    Advertisement updated = advertisementRepository.save(advertisement);
    log.info("Advertisement updated successfully: {}", updated.getId());

    return toResponse(updated);
}
    /**
     * Get all advertisements
     */
    @Transactional(readOnly = true)
    public List<AdvertisementResponse> getAllAdvertisements() {
        return advertisementRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get advertisements by status
     */
    @Transactional(readOnly = true)
    public List<AdvertisementResponse> getAdvertisementsByStatus(String status) {
        AdvertisementStatus enumStatus = AdvertisementStatus.valueOf(status.toUpperCase());
        return advertisementRepository.findByStatusOrderByCreatedAtDesc(enumStatus)
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get advertisement by ID
     */
    @Transactional(readOnly = true)
    public AdvertisementResponse getAdvertisementById(Long id) {
        Advertisement advertisement = advertisementRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Advertisement not found with ID: " + id));
        return toResponse(advertisement);
    }

    /**
     * Delete advertisement
     */
    @Transactional
    public void deleteAdvertisement(Long id) {
        Advertisement advertisement = advertisementRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Advertisement not found with ID: " + id));

        // Delete banner from Cloudinary
        cloudinaryService.deleteImage(advertisement.getBannerPublicId());

        // Delete from database
        advertisementRepository.delete(advertisement);
        log.info("Advertisement deleted successfully: {}", id);
    }

    /**
     * Get advertisement statistics
     */
    @Transactional(readOnly = true)
    public AdvertisementStatsResponse getStatistics() {
        Long total = advertisementRepository.count();
        Long active = advertisementRepository.countActiveAdvertisements();
        Long totalViews = advertisementRepository.getTotalViews();
        Long totalClicks = advertisementRepository.getTotalClicks();

        return AdvertisementStatsResponse.builder()
            .total(total != null ? total : 0L)
            .active(active != null ? active : 0L)
            .totalViews(totalViews != null ? totalViews : 0L)
            .totalClicks(totalClicks != null ? totalClicks : 0L)
            .build();
    }

    /**
     * Increment views
     */
    @Transactional
    public void incrementViews(Long id) {
        Advertisement advertisement = advertisementRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Advertisement not found with ID: " + id));
        advertisement.setViews(advertisement.getViews() + 1);
        advertisementRepository.save(advertisement);
    }

    /**
     * Increment clicks
     */
    @Transactional
    public void incrementClicks(Long id) {
        Advertisement advertisement = advertisementRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Advertisement not found with ID: " + id));
        advertisement.setClicks(advertisement.getClicks() + 1);
        advertisementRepository.save(advertisement);
    }

    /**
     * Validate dates
     */
    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("End date must be after start date");
        }
        if (startDate.isBefore(LocalDate.now().minusDays(1))) {
            throw new IllegalArgumentException("Start date cannot be in the past");
        }
    }

    /**
     * Convert Entity to Response DTO
     */
    private AdvertisementResponse toResponse(Advertisement advertisement) {
        String dateRange = advertisement.getStartDate().format(DATE_FORMATTER) + " - " + 
                          advertisement.getEndDate().format(DATE_FORMATTER);

        return AdvertisementResponse.builder()
            .id(advertisement.getId())
            .title(advertisement.getTitle())
            .productId(advertisement.getProduct().getProductId())
            .productName(advertisement.getProduct().getName())
            .description(advertisement.getDescription())
            .startDate(advertisement.getStartDate())
            .endDate(advertisement.getEndDate())
            .dateRange(dateRange)
            .bannerUrl(advertisement.getBannerUrl())
            .views(advertisement.getViews())
            .clicks(advertisement.getClicks())
            .status(advertisement.getStatus().name().toLowerCase())
            .createdAt(advertisement.getCreatedAt())
            .updatedAt(advertisement.getUpdatedAt())
            .discountValue(advertisement.getDiscountValue())
            .discountType(advertisement.getDiscountType() != null ? 
            advertisement.getDiscountType().name() : null)
            .build();
    }
}