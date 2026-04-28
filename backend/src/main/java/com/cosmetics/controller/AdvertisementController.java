package com.cosmetics.controller;

import com.cosmetics.dto.request.*;
import com.cosmetics.dto.response.*;
import com.cosmetics.service.AdvertisementService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("${api.prefix}/advertisements")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdvertisementController {

    private final AdvertisementService advertisementService;

    /**
     * Tạo advertisement mới
     * POST /api/v1/advertisements
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createAdvertisement(
            @RequestParam("title") String title,
            @RequestParam("productId") Long productId,
            @RequestParam("description") String description,
            @RequestParam("startDate") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam("endDate") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam("discountType") String discountType,      
            @RequestParam("discountValue") BigDecimal discountValue,
            @RequestParam("banner") MultipartFile banner) {
        try {
            AdvertisementRequest request = AdvertisementRequest.builder()
                .title(title)
                .productId(productId)
                .description(description)
                .startDate(startDate)
                .endDate(endDate)
                .discountType(discountType)       
                .discountValue(discountValue)
                .build();
            
            AdvertisementResponse response = advertisementService.createAdvertisement(request, banner);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Failed to upload image: " + e.getMessage());
        }
    }

    /**
     * Update advertisement
     * PUT /api/v1/advertisements/{id}
     */
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateAdvertisement(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam("productId") Long productId,
            @RequestParam("description") String description,
            @RequestParam("startDate") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam("endDate") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam("discountType") String discountType,          
            @RequestParam("discountValue") BigDecimal discountValue,
            @RequestParam(value = "banner", required = false) MultipartFile banner) {
        try {
            AdvertisementRequest request = AdvertisementRequest.builder()
                .title(title)
                .productId(productId)
                .description(description)
                .startDate(startDate)
                .endDate(endDate)
                .discountType(discountType)        
                .discountValue(discountValue) 
                .build();
            
            AdvertisementResponse response = advertisementService.updateAdvertisement(id, request, banner);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Failed to upload image: " + e.getMessage());
        }
    }

    /**
     * Get all advertisements
     * GET /api/v1/advertisements
     */
    @GetMapping
    public ResponseEntity<List<AdvertisementResponse>> getAllAdvertisements() {
        List<AdvertisementResponse> advertisements = advertisementService.getAllAdvertisements();
        return ResponseEntity.ok(advertisements);
    }

    /**
     * Get advertisements by status
     * GET /api/v1/advertisements/status/{status}
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<?> getAdvertisementsByStatus(@PathVariable String status) {
        try {
            List<AdvertisementResponse> advertisements = advertisementService.getAdvertisementsByStatus(status);
            return ResponseEntity.ok(advertisements);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid status: " + status);
        }
    }

    /**
     * Get advertisement by ID
     * GET /api/v1/advertisements/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getAdvertisementById(@PathVariable Long id) {
        try {
            AdvertisementResponse response = advertisementService.getAdvertisementById(id);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    /**
     * Delete advertisement
     * DELETE /api/v1/advertisements/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAdvertisement(@PathVariable Long id) {
        try {
            advertisementService.deleteAdvertisement(id);
            return ResponseEntity.ok("Advertisement deleted successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    /**
     * Get statistics
     * GET /api/v1/advertisements/stats
     */
    @GetMapping("/stats")
    public ResponseEntity<AdvertisementStatsResponse> getStatistics() {
        AdvertisementStatsResponse stats = advertisementService.getStatistics();
        return ResponseEntity.ok(stats);
    }

    /**
     * Increment views
     * POST /api/v1/advertisements/{id}/views
     */
    @PostMapping("/{id}/views")
    public ResponseEntity<?> incrementViews(@PathVariable Long id) {
        try {
            advertisementService.incrementViews(id);
            return ResponseEntity.ok("Views incremented");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    /**
     * Increment clicks
     * POST /api/v1/advertisements/{id}/clicks
     */
    @PostMapping("/{id}/clicks")
    public ResponseEntity<?> incrementClicks(@PathVariable Long id) {
        try {
            advertisementService.incrementClicks(id);
            return ResponseEntity.ok("Clicks incremented");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
}