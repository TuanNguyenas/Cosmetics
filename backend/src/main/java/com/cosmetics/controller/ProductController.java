package com.cosmetics.controller;

import com.cosmetics.enums.AdvertisementStatus;
import com.cosmetics.enums.DiscountType;
import com.cosmetics.dto.request.ProductCreateRequest;
import com.cosmetics.dto.request.ProductFilterRequest;
import com.cosmetics.dto.request.ReviewRequest;
import com.cosmetics.dto.response.ApiResponse;
import com.cosmetics.dto.response.ImageResponse;
import com.cosmetics.dto.response.ProductResponse;
import com.cosmetics.dto.response.ReviewResponse;
import com.cosmetics.exception.ResourceNotFoundException;
import com.cosmetics.model.product.Product;
import com.cosmetics.model.advertisement.Advertisement;  // ✅ THÊM
import com.cosmetics.repository.advertisement.AdvertisementRepository;  // ✅ THÊM
import com.cosmetics.repository.product.ProductRepository;  // ✅ THÊM
import com.cosmetics.service.Impl.IProductService;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;  // ✅ THÊM
import org.springframework.data.domain.PageRequest;  // ✅ THÊM
import org.springframework.data.domain.Pageable;  // ✅ THÊM
import org.springframework.http.HttpStatus;  // ✅ THÊM
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;  // ✅ THÊM
import java.math.RoundingMode;  // ✅ THÊM
import java.time.LocalDate;  // ✅ THÊM
import java.util.*;  // ✅ THÊM
import java.util.stream.Collectors;  // ✅ THÊM

import static org.springframework.http.HttpStatus.NOT_FOUND;

@RequiredArgsConstructor
@RestController
@RequestMapping("${api.prefix}/products")
public class ProductController {
    private final IProductService productService;
    private final AdvertisementRepository advertisementRepository;  // ✅ THÊM
    private final ProductRepository productRepository;  // ✅ THÊM

    @PostMapping("/add")
    public ResponseEntity<ApiResponse> createProduct(
            @ModelAttribute ProductCreateRequest request,
            @RequestParam(value = "thumbnailFile", required = false) MultipartFile thumbnailFile) {
        try {
            // Gán file vào request nếu có (giống như API upload images)
            if (thumbnailFile != null && !thumbnailFile.isEmpty()) {
                request.setThumbnailFile(thumbnailFile);
            }

            ProductResponse productResponse = productService.createProduct(request);
            return ResponseEntity.ok(new ApiResponse("success", productResponse));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new ApiResponse("Lỗi khi tạo sản phẩm: " + e.getMessage(), null));
        }
    }

    @PutMapping(value = "/{productId}", consumes = { "multipart/form-data" })
    public ResponseEntity<ApiResponse> updateProduct(
            @PathVariable Long productId,
            @ModelAttribute ProductCreateRequest request,
            @RequestParam(value = "thumbnailFile", required = false) MultipartFile thumbnailFile) {
        try {
            // Gán file vào request nếu có (giống như API create)
            if (thumbnailFile != null && !thumbnailFile.isEmpty()) {
                request.setThumbnailFile(thumbnailFile);
            }
            ProductResponse productResponse = productService.updateProduct(productId, request);
            return ResponseEntity.ok(new ApiResponse("success", productResponse));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(e.getMessage(), null));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new ApiResponse("Lỗi khi cập nhật sản phẩm: " + e.getMessage(), null));
        }
    }

    @PostMapping("/filter")
    public ResponseEntity<Map<String, Object>> filterProducts(
            @RequestBody ProductFilterRequest filter,
            @RequestParam int page,
            @RequestParam(defaultValue = "10") int size) {
        Map<String, Object> result = productService.filterProducts(filter, page, size);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/latest")
    public ResponseEntity<Map<String, Object>> latestProducts(
            @RequestParam int page,
            @RequestParam(defaultValue = "20") int size) {
        Map<String, Object> result = productService.getNewestProducts(page, size);
        return ResponseEntity.ok(result);
    }

    // ✅ THÊM METHOD MỚI - Lấy sản phẩm đang giảm giá
    @GetMapping("/discounted")
    public ResponseEntity<?> getDiscountedProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        
        try {
            LocalDate today = LocalDate.now();
            Pageable pageable = PageRequest.of(page, size);
            
            // Lấy tất cả advertisement đang active
            List<Advertisement> activeAds = advertisementRepository
                .findByStatusOrderByCreatedAtDesc(AdvertisementStatus.ACTIVE)
                .stream()
                .filter(ad -> !today.isBefore(ad.getStartDate()) && !today.isAfter(ad.getEndDate()))
                .filter(ad -> ad.getDiscountValue() != null && ad.getDiscountValue().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());
            
            // Lấy danh sách productId đang có khuyến mãi
            List<Long> discountedProductIds = activeAds.stream()
                .map(ad -> ad.getProduct().getProductId())
                .distinct()
                .collect(Collectors.toList());
            
            if (discountedProductIds.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                    "items", Collections.emptyList(),
                    "totalPages", 0,
                    "totalElements", 0,
                    "currentPage", page
                ));
            }
            
            // Lấy sản phẩm theo danh sách ID
            Page<Product> productPage = productRepository
                .findByProductIdIn(discountedProductIds, pageable);
            
            // Map sang DTO với thông tin giảm giá
            List<Map<String, Object>> items = productPage.getContent().stream()
                .map(product -> {
                    Map<String, Object> item = new HashMap<>();
                    
                    // Tìm advertisement cho sản phẩm này
                    Optional<Advertisement> adOpt = activeAds.stream()
                        .filter(ad -> ad.getProduct().getProductId().equals(product.getProductId()))
                        .findFirst();
                    
                    BigDecimal finalPrice = product.getPrice();
                    BigDecimal discount = BigDecimal.ZERO;
                    BigDecimal discountPercent = BigDecimal.ZERO;
                    
                    if (adOpt.isPresent()) {
                        Advertisement ad = adOpt.get();
                        if (ad.getDiscountType() == DiscountType.PERCENTAGE) {
                            discountPercent = ad.getDiscountValue();
                            discount = product.getPrice()
                                .multiply(ad.getDiscountValue())
                                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                            finalPrice = product.getPrice().subtract(discount);
                        } else if (ad.getDiscountType() == DiscountType.FIXED_AMOUNT) {
                            discount = ad.getDiscountValue();
                            finalPrice = product.getPrice().subtract(discount);
                            if (finalPrice.compareTo(BigDecimal.ZERO) < 0) {
                                finalPrice = BigDecimal.ZERO;
                            }
                            // Tính % giảm cho FIXED_AMOUNT
                            if (product.getPrice().compareTo(BigDecimal.ZERO) > 0) {
                                discountPercent = discount
                                    .multiply(BigDecimal.valueOf(100))
                                    .divide(product.getPrice(), 2, RoundingMode.HALF_UP);
                            }
                        }
                    }
                    
                    item.put("productId", product.getProductId());
                    item.put("id", product.getProductId());
                    item.put("name", product.getName());
                    item.put("description", product.getDescription());
                    item.put("thumbnail", product.getThumbnail());
                    item.put("price", product.getPrice());
                    item.put("originalPrice", product.getPrice());
                    item.put("finalPrice", finalPrice);
                    item.put("discount", discount);
                    item.put("discountPercent", discountPercent);
                    item.put("brand", product.getBrand() != null ? product.getBrand() : "");
                    
                    return item;
                })
                .collect(Collectors.toList());
            
            Map<String, Object> response = new HashMap<>();
            response.put("items", items);
            response.put("totalPages", productPage.getTotalPages());
            response.put("totalElements", productPage.getTotalElements());
            response.put("currentPage", page);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Lỗi khi lấy sản phẩm giảm giá: " + e.getMessage()));
        }
    }

    @GetMapping("/product/{id}")
    public ResponseEntity<ApiResponse> getProductById(@PathVariable Long id) {
        try {
            Product product = productService.getProductById(id);
            ProductResponse productResponse = productService.convertToResponse(product);
            return ResponseEntity.ok(new ApiResponse("success", productResponse));
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(NOT_FOUND).body(new ApiResponse(e.getMessage(), null));
        }
    }

    @PostMapping("/{productId}/images")
    public ResponseEntity<?> uploadImagesForProduct(
            @PathVariable Long productId,
            @RequestParam("images") List<MultipartFile> images) {
        try {
            List<ImageResponse> savedImages = productService.addProductImage(productId, images);
            return ResponseEntity.ok(savedImages);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Lỗi upload ảnh: " + e.getMessage());
        }
    }

    @PostMapping("/{productId}/user/{userId}")
    public ReviewResponse addReview(
            @PathVariable Long productId,
            @PathVariable Long userId,
            @ModelAttribute ReviewRequest request) {
        return productService.addReview(productId, userId, request);
    }

    @GetMapping("/reviews/{productId}")
    public ResponseEntity<Map<String, Object>> getProductReviews(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        try {
            Map<String, Object> reviews = productService.getProductReviews(productId, page, size);
            return ResponseEntity.ok(reviews);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Lỗi khi lấy danh sách review: " + e.getMessage());
            return ResponseEntity.internalServerError().body(error);
        }
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse> searchProducts(@RequestParam("q") String query) {
        List<Product> products = productService.searchProductsByName(query);

        List<ProductResponse> responses = products.stream()
                .map(productService::convertToResponse)
                .toList();

        return ResponseEntity.ok(new ApiResponse("success", responses));
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAllProducts() {
        try {
            List<Product> products = productService.getAllProducts();
            List<ProductResponse> responses = products.stream()
                    .map(productService::convertToResponse)
                    .toList();
            return ResponseEntity.ok(new ApiResponse("success", responses));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new ApiResponse("Lỗi khi lấy danh sách sản phẩm: " + e.getMessage(), null));
        }
    }
}