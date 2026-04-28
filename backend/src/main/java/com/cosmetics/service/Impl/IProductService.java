package com.cosmetics.service.Impl;

import com.cosmetics.dto.request.ProductCreateRequest;
import com.cosmetics.dto.request.ProductFilterRequest;
import com.cosmetics.dto.request.ReviewRequest;
import com.cosmetics.dto.response.ImageResponse;
import com.cosmetics.dto.response.ProductFilterResponse;
import com.cosmetics.dto.response.ProductResponse;
import com.cosmetics.dto.response.ReviewResponse;
import com.cosmetics.model.product.Product;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

public interface IProductService {
    Map<String, Object> filterProducts(ProductFilterRequest filter, int page, int size);

    Map<String, Object> getNewestProducts(int page, int size);

    ProductFilterResponse convertFilterResponse(Object[] row);

    Product getProductById(Long id);

    ProductResponse convertToResponse(Product product);

    ProductResponse createProduct(ProductCreateRequest request);

    ProductResponse updateProduct(Long productId, ProductCreateRequest request);

    List<ImageResponse> addProductImage(Long productId, List<MultipartFile> images);

    ReviewResponse addReview(Long productId, Long userId, ReviewRequest request);

    List<Product> searchProductsByName(String query);

    Map<String, Object> getProductReviews(Long productId, int page, int size);

    List<Product> getAllProducts();
}
