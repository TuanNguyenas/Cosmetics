package com.cosmetics.service;

import com.cosmetics.dto.request.ProductCreateRequest;
import com.cosmetics.dto.request.ProductFilterRequest;
import com.cosmetics.dto.request.ReviewRequest;
import com.cosmetics.dto.response.*;
import com.cosmetics.enums.OrderStatus;
import com.cosmetics.enums.DiscountType;
import com.cosmetics.exception.ResourceNotFoundException;
import com.cosmetics.model.advertisement.Advertisement;
import com.cosmetics.model.product.Product;
import com.cosmetics.model.product.ProductImage;
import com.cosmetics.model.review.Review;
import com.cosmetics.model.review.ReviewImage;
import com.cosmetics.model.auth.User;
import com.cosmetics.repository.order.OrderItemRepository;
import com.cosmetics.repository.product.ProductImageRepository;
import com.cosmetics.repository.product.ProductRepository;
import com.cosmetics.repository.review.ReviewImageRepository;
import com.cosmetics.repository.review.ReviewRepository;
import com.cosmetics.repository.auth.UserRepository;
import com.cosmetics.repository.advertisement.AdvertisementRepository;
import com.cosmetics.service.Impl.IProductService;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ProductService implements IProductService {
    @PersistenceContext
    private final EntityManager entityManager;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final ReviewImageRepository reviewImageRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;
    private final OrderItemRepository orderItemRepository;
    private final AdvertisementRepository advertisementRepository;
    private final CloudinaryService cloudinaryService;
    private final ModelMapper modelMapper;

    @Override
    public Map<String, Object> filterProducts(ProductFilterRequest filter, int page, int size) {
        StringBuilder where = new StringBuilder(" WHERE 1=1 ");
        Map<String, Object> params = new HashMap<>();

        // --- Filter theo brand ---
        if (filter.getBrand() != null && !filter.getBrand().isEmpty()) {
            String inClause = filter.getBrand().stream()
                    .map(b -> "'" + b.replace("'", "''") + "'") // escape tránh SQL injection
                    .collect(Collectors.joining(","));
            where.append(" AND p.brand IN (" + inClause + ")");
        }

        // --- Filter theo minPrice ---
        if (filter.getMinPrice() != null) {
            where.append(" AND p.price >= :minPrice ");
            params.put("minPrice", filter.getMinPrice());
        }

        // --- Filter theo maxPrice ---
        if (filter.getMaxPrice() != null) {
            where.append(" AND p.price <= :maxPrice ");
            params.put("maxPrice", filter.getMaxPrice());
        }

        // --- Count Query ---
        String countSql = "SELECT COUNT(DISTINCT p.product_id) FROM products p " + where;
        Query countQuery = entityManager.createNativeQuery(countSql);
        params.forEach(countQuery::setParameter);

        Long total = ((Number) countQuery.getSingleResult()).longValue();
        if (total == 0) {
            return createEmptyResponse(page, size);
        }

        // --- Product IDs Query ---
        String productIdSql = """
                SELECT p.product_id
                FROM products p
                """ + where + """
                ORDER BY p.update_at DESC
                LIMIT :limit OFFSET :offset
                """;

        Query productIdQuery = entityManager.createNativeQuery(productIdSql);
        params.forEach(productIdQuery::setParameter);
        productIdQuery.setParameter("limit", size);
        productIdQuery.setParameter("offset", page * size);

        @SuppressWarnings("unchecked")
        List<Long> productIds = productIdQuery.getResultList();
        if (productIds.isEmpty()) {
            return createEmptyResponse(page, size);
        }

        // --- Query Products ---
        String productSql = """
                SELECT p.product_id,
                   p.name,
                   p.description,
                   p.brand,
                   p.price,
                   p.thumbnail,
                   p.remaining_quantity,
                   p.total_quantity,
                   a.discount_value,
                   a.discount_type
                FROM products p
                LEFT JOIN advertisements a ON p.product_id = a.product_id
                    AND a.status = 'ACTIVE'
                    AND CURDATE() BETWEEN a.start_date AND a.end_date
                WHERE p.product_id IN (:ids)
                ORDER BY p.update_at DESC
                """;

        Query productQuery = entityManager.createNativeQuery(productSql);
        productQuery.setParameter("ids", productIds);

        @SuppressWarnings("unchecked")
        List<Object[]> rows = productQuery.getResultList();

        List<Map<String, Object>> products = rows.stream()
                .map(row -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("productId", ((Number) row[0]).longValue());
                    map.put("name", row[1]);
                    map.put("description", row[2]);
                    map.put("brand", row[3]);

                    BigDecimal price = row[4] != null ? (BigDecimal) row[4] : BigDecimal.ZERO;
                    map.put("price", price);
                    map.put("thumbnail", row[5]);
                    map.put("remainingQuantity", row[6] != null ? ((Number) row[6]).intValue() : 0);
                    map.put("totalQuantity", row[7] != null ? ((Number) row[7]).intValue() : 0);

                    //
                    BigDecimal discountValue = row[8] != null ? (BigDecimal) row[8] : null;
                    String discountType = (String) row[9];

                    if (discountValue != null && discountType != null) {
                        BigDecimal discountedPrice;
                        int discountPercentage;

                        if ("PERCENTAGE".equals(discountType)) {
                            // Giảm theo %
                            BigDecimal discount = price.multiply(discountValue).divide(BigDecimal.valueOf(100), 2,
                                    RoundingMode.HALF_UP);
                            discountedPrice = price.subtract(discount);
                            discountPercentage = discountValue.intValue();
                        } else {
                            // Giảm số tiền cố định
                            discountedPrice = price.subtract(discountValue);
                            if (discountedPrice.compareTo(BigDecimal.ZERO) < 0) {
                                discountedPrice = BigDecimal.ZERO;
                            }
                            discountPercentage = price.compareTo(BigDecimal.ZERO) > 0
                                    ? discountValue.multiply(BigDecimal.valueOf(100))
                                            .divide(price, 0, RoundingMode.HALF_UP).intValue()
                                    : 0;
                        }

                        map.put("discountedPrice", discountedPrice);
                        map.put("discountPercentage", discountPercentage);
                    } else {
                        map.put("discountedPrice", null);
                        map.put("discountPercentage", null);
                    }

                    return map;
                })
                .toList();

        return Map.of(
                "items", products,
                "total", total,
                "page", page,
                "size", size);
    }

    @Override
    public Map<String, Object> getNewestProducts(int page, int size) {
        String countSql = "SELECT COUNT(*) FROM products";
        Long total = ((Number) entityManager.createNativeQuery(countSql).getSingleResult()).longValue();

        if (total == 0) {
            return createEmptyResponse(page, size);
        }

        String sql = """
                SELECT p.product_id,
                       p.name,
                       p.description,
                       p.brand,
                       p.price,
                       p.create_at,
                       p.thumbnail
                FROM products p
                ORDER BY p.create_at DESC
                LIMIT :limit OFFSET :offset
                """;

        Query query = entityManager.createNativeQuery(sql);
        query.setParameter("limit", size);
        query.setParameter("offset", page * size);

        @SuppressWarnings("unchecked")
        List<Object[]> rows = query.getResultList();

        List<LatestProductResponse> products = rows.stream()
                .map(this::convertLatestResponses)
                .toList();

        return Map.of(
                "items", products,
                "total", total,
                "page", page,
                "size", size);
    }

    @Override
    public ProductFilterResponse convertFilterResponse(Object[] row) {
        ProductFilterResponse response = new ProductFilterResponse();
        response.setName((String) row[0]);
        response.setDescription((String) row[1]);
        response.setBrand((String) row[2]);
        response.setPrice(row[3] != null ? (BigDecimal) row[3] : null);
        response.setThumbnail((String) row[4]);
        return response;
    }

    public LatestProductResponse convertLatestResponses(Object[] row) {
        LatestProductResponse response = new LatestProductResponse();
        response.setProductId(((Number) row[0]).longValue());
        response.setName((String) row[1]);
        response.setDescription((String) row[2]);
        response.setBrand((String) row[3]);
        response.setPrice(row[4] != null ? (BigDecimal) row[4] : null);
        response.setCreateAt(
                row[5] != null ? ((Timestamp) row[5]).toLocalDateTime() : null);
        response.setThumbnail((String) row[6]);
        return response;
    }

    @Override
    public List<ImageResponse> addProductImage(Long productId, List<MultipartFile> files) {
        Optional<Product> optionalProduct = productRepository.findById(productId);
        if (optionalProduct.isEmpty()) {
            throw new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + productId);
        }

        Product product = optionalProduct.get();
        List<ProductImage> newImages = new ArrayList<>();

        for (MultipartFile file : files) {
            if (!file.isEmpty()) {
                // ✅ Sửa: truyền file.getBytes() vào uploadFile()
                String imageUrl = null;
                try {
                    imageUrl = cloudinaryService.uploadFile(file);
                } catch (IOException e) {
                    throw new RuntimeException(e);
                }
                ProductImage image = new ProductImage(imageUrl, product);
                newImages.add(image);
            }
        }

        List<ProductImage> savedImages = productImageRepository.saveAll(newImages);

        // ✅ Chuyển sang DTO trả về
        return savedImages.stream()
                .map(img -> new ImageResponse(img.getImageId(), img.getUrl()))
                .toList();
    }

    @Override
    @Transactional
    public ReviewResponse addReview(Long productId, Long userId, ReviewRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + productId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với ID: " + userId));

        List<OrderStatus> allowedStatuses = List.of(OrderStatus.PAID, OrderStatus.DELIVERED);
        boolean hasPurchased = orderItemRepository.existsByProductAndUserInStatuses(productId, userId, allowedStatuses);
        if (!hasPurchased) {
            throw new IllegalStateException("Bạn cần mua sản phẩm trước khi đánh giá.");
        }

        if (reviewRepository.existsByProduct_ProductIdAndUser_Id(productId, userId)) {
            throw new IllegalStateException("Bạn đã đánh giá sản phẩm này.");
        }

        Review review = new Review();
        review.setStar(request.getStar());
        review.setComment(request.getComment());
        review.setUser(user);
        review.setProduct(product);

        // ✅ Upload ảnh và liên kết
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            for (MultipartFile file : request.getImages()) {
                if (!file.isEmpty()) {
                    try {
                        String imageUrl = cloudinaryService.uploadFile(file);
                        ReviewImage image = new ReviewImage();
                        image.setUrl(imageUrl);

                        // ✅ Gắn 2 chiều
                        review.addImage(image);
                    } catch (IOException e) {
                        throw new RuntimeException("Lỗi khi upload ảnh review", e);
                    }
                }
            }
        }

        // ✅ Chỉ cần save review — Hibernate sẽ tự cascade ảnh
        Review savedReview = reviewRepository.save(review);

        // ✅ Trả về DTO
        return new ReviewResponse(
                savedReview.getReviewID(),
                savedReview.getStar(),
                savedReview.getComment(),
                savedReview.getUser().getUsername(),
                savedReview.getImages().stream()
                        .map(img -> new ImageResponse(img.getImageId(), img.getUrl()))
                        .toList());
    }

    public Map<String, Object> getProductReviews(Long productId, int page, int size) {
        // 1️⃣ Đếm tổng số review
        String countSql = "SELECT COUNT(*) FROM reviews r WHERE r.product_id = :productId";
        Long total = ((Number) entityManager.createNativeQuery(countSql)
                .setParameter("productId", productId)
                .getSingleResult()).longValue();

        // 2️⃣ Lấy dữ liệu review + ảnh + tên người dùng (fname + lname)
        String querySql = """
                SELECT r.reviewid, r.star, r.comment, u.fname, u.lname, ri.url
                FROM reviews r
                JOIN customer u ON r.user_id = u.id
                LEFT JOIN review_image ri ON ri.review_id = r.reviewid
                WHERE r.product_id = :productId
                ORDER BY r.reviewid DESC
                LIMIT :limit OFFSET :offset
                """;

        List<Object[]> rows = entityManager.createNativeQuery(querySql)
                .setParameter("productId", productId)
                .setParameter("limit", size)
                .setParameter("offset", page * size)
                .getResultList();

        // 3️⃣ Gom nhóm ảnh theo reviewId
        Map<Long, Map<String, Object>> reviewMap = new LinkedHashMap<>();

        for (Object[] row : rows) {
            Long reviewId = ((Number) row[0]).longValue();
            Integer star = row[1] != null ? ((Number) row[1]).intValue() : null;
            String comment = (String) row[2];
            String fname = (String) row[3];
            String lname = (String) row[4];
            String imageUrl = (String) row[5];

            String name = ((fname != null ? fname : "") + " " + (lname != null ? lname : "")).trim();

            // Nếu review chưa có trong map → tạo mới
            reviewMap.computeIfAbsent(reviewId, id -> {
                Map<String, Object> review = new HashMap<>();
                review.put("reviewId", id);
                review.put("star", star);
                review.put("comment", comment);
                review.put("name", name);
                review.put("images", new ArrayList<String>());
                return review;
            });

            // Thêm ảnh (nếu có)
            if (imageUrl != null) {
                ((List<String>) reviewMap.get(reviewId).get("images")).add(imageUrl);
            }
        }

        // 4️⃣ Tạo danh sách review
        List<Map<String, Object>> reviews = new ArrayList<>(reviewMap.values());

        // 5️⃣ Tạo phản hồi (meta + data)
        Map<String, Object> response = new HashMap<>();
        response.put("totalElements", total);
        response.put("totalPages", (int) Math.ceil((double) total / size));
        response.put("page", page);
        response.put("size", size);
        response.put("reviews", reviews);

        return response;
    }

    private Map<String, Object> createEmptyResponse(int page, int size) {
        return Map.of(
                "items", Collections.emptyList(),
                "total", 0,
                "page", page,
                "size", size);
    }

    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found!"));
    }

    @Override
    public ProductResponse convertToResponse(Product product) {
        // Chuyển các field cơ bản
        ProductResponse productResponse = modelMapper.map(product, ProductResponse.class);

        // ✅ Set productId (giữ cả hai cách set để đảm bảo tương thích)
        productResponse.setProductId(product.getProductId());
        // Đảm bảo ID đúng (nếu có setter setId)
        if (productResponse.getProductId() == null) {
            productResponse.setProductId(product.getProductId());
        }

        // --- Lấy advertisement active
        Optional<Advertisement> activeAdOpt = advertisementRepository
                .findActiveAdvertisementByProductId(product.getProductId(), LocalDate.now());

        if (activeAdOpt.isPresent()) {
            Advertisement activeAd = activeAdOpt.get();
            BigDecimal discountedPrice = product.getPrice();

            if (activeAd.getDiscountValue() != null) {
                // Tính giá sau giảm
                if (activeAd.getDiscountType() == DiscountType.PERCENTAGE) {
                    BigDecimal discountAmount = product.getPrice()
                            .multiply(activeAd.getDiscountValue())
                            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    discountedPrice = product.getPrice().subtract(discountAmount);
                } else if (activeAd.getDiscountType() == DiscountType.FIXED_AMOUNT) {
                    discountedPrice = product.getPrice().subtract(activeAd.getDiscountValue());
                    if (discountedPrice.compareTo(BigDecimal.ZERO) < 0) {
                        discountedPrice = BigDecimal.ZERO;
                    }
                }

                productResponse.setDiscountedPrice(discountedPrice);

                // Tính % giảm giá
                BigDecimal discountPercent = BigDecimal.valueOf(100)
                        .multiply(product.getPrice().subtract(discountedPrice))
                        .divide(product.getPrice(), 0, RoundingMode.HALF_UP);
                productResponse.setDiscountPercentage(discountPercent.intValue());
            } else {
                productResponse.setDiscountedPrice(null);
                productResponse.setDiscountPercentage(null);
            }
        } else {
            // Không có khuyến mãi
            productResponse.setDiscountedPrice(null);
            productResponse.setDiscountPercentage(null);
        }

        // --- Gán images
        if (product.getImages() != null && !product.getImages().isEmpty()) {
            List<ImageResponse> images = product.getImages().stream()
                    .map(img -> new ImageResponse(img.getImageId(), img.getUrl()))
                    .toList();
            productResponse.setImages(images);
        }

        return productResponse;
    }

    @Override
    public ProductResponse createProduct(ProductCreateRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setBrand(request.getBrand());
        product.setPrice(request.getPrice());
        product.setTotalQuantity(request.getTotalQuantity());
        product.setRemainingQuantity(request.getRemainingQuantity());
        product.setPendingQuantity(request.getPendingQuantity());

        // ✅ Upload thumbnail nếu có file (giống như addProductImage)
        MultipartFile thumbnailFile = request.getThumbnailFile();
        String thumbnailUrl = null;

        if (thumbnailFile != null && !thumbnailFile.isEmpty()) {
            try {
                // Upload file lên Cloudinary và lấy URL (giống như addProductImage - dòng 225)
                thumbnailUrl = cloudinaryService.uploadFile(thumbnailFile);
            } catch (IOException e) {
                throw new RuntimeException("Lỗi khi upload thumbnail: " + e.getMessage(), e);
            }
        } else if (request.getThumbnail() != null && !request.getThumbnail().trim().isEmpty()) {
            // Nếu không có file nhưng có URL string thì dùng URL đó
            thumbnailUrl = request.getThumbnail();
        }

        // Set thumbnail URL vào product (giống như set URL vào ProductImage - dòng 229)
        product.setThumbnail(thumbnailUrl);

        LocalDateTime now = LocalDateTime.now();
        product.setCreateAt(now);
        product.setUpdateAt(now);

        Product savedProduct = productRepository.save(product);
        return convertToResponse(savedProduct);
    }

    @Override
    public ProductResponse updateProduct(Long productId, ProductCreateRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found!"));

        // Chỉ update các trường có giá trị (partial update)
        // Với FormData, nếu field không có trong request, giá trị sẽ là null cho
        // String/Object, 0 cho int
        // Vì vậy ta kiểm tra xem field có được gửi lên không bằng cách kiểm tra giá trị
        // khác với giá trị hiện tại
        // hoặc kiểm tra null/empty cho String

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            product.setName(request.getName());
        }
        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }
        if (request.getBrand() != null && !request.getBrand().trim().isEmpty()) {
            product.setBrand(request.getBrand());
        }
        if (request.getPrice() != null) {
            product.setPrice(request.getPrice());
        }
        // Với int, nếu FormData có field thì sẽ có giá trị (có thể là 0)
        // Ta sẽ luôn update nếu có trong request (vì không thể phân biệt "không gửi" vs
        // "gửi giá trị 0")
        // Nhưng để an toàn, ta chỉ update nếu giá trị khác với giá trị hiện tại
        // Hoặc ta có thể dùng một cách khác: kiểm tra xem có field trong FormData không
        // Tạm thời, ta sẽ update nếu giá trị khác với giá trị hiện tại
        if (request.getTotalQuantity() != product.getTotalQuantity()) {
            product.setTotalQuantity(request.getTotalQuantity());
        }
        if (request.getRemainingQuantity() != product.getRemainingQuantity()) {
            product.setRemainingQuantity(request.getRemainingQuantity());
        }
        if (request.getPendingQuantity() != product.getPendingQuantity()) {
            product.setPendingQuantity(request.getPendingQuantity());
        }

        // Xử lý thumbnail: chỉ update nếu có file mới hoặc URL mới
        MultipartFile thumbnailFile = request.getThumbnailFile();
        if (thumbnailFile != null && !thumbnailFile.isEmpty()) {
            try {
                String thumbnailUrl = cloudinaryService.uploadFile(thumbnailFile);
                product.setThumbnail(thumbnailUrl);
            } catch (IOException e) {
                throw new RuntimeException("Lỗi khi upload thumbnail: " + e.getMessage(), e);
            }
        } else if (request.getThumbnail() != null && !request.getThumbnail().trim().isEmpty()) {
            product.setThumbnail(request.getThumbnail());
        }
        // Nếu không có thumbnailFile và không có thumbnail URL, giữ nguyên thumbnail
        // hiện tại

        product.setUpdateAt(LocalDateTime.now());

        Product updatedProduct = productRepository.save(product);
        return convertToResponse(updatedProduct);
    }

    // @Override
    // public List<Product> searchProductsByName(String name) {

    // String sql = "SELECT * FROM products p WHERE p.name COLLATE
    // utf8mb4_general_ci LIKE :searchName";

    // // Sử dụng '%' để tìm kiếm chứa chuỗi
    // String searchPattern = "%" + name + "%";

    // Query query = entityManager.createNativeQuery(sql, Product.class); // Map to
    // Product entity
    // query.setParameter("searchName", searchPattern);

    // @SuppressWarnings("unchecked")
    // List<Product> products = query.getResultList();
    // return products;
    // }
    @SuppressWarnings("unchecked")
    public List<Product> searchProductsByName(String name) {
        if (name == null || name.trim().isEmpty()) {
            String sqlAll = "SELECT * FROM products";
            Query queryAll = entityManager.createNativeQuery(sqlAll, Product.class);
            return queryAll.getResultList();
        }

        String sql = "SELECT * FROM products p WHERE p.name COLLATE utf8mb4_general_ci LIKE :searchName";
        String searchPattern = "%" + name + "%";

        Query query = entityManager.createNativeQuery(sql, Product.class);
        query.setParameter("searchName", searchPattern);

        return (List<Product>) query.getResultList();
    }

    @Override
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public BigDecimal calculateDiscountedPrice(Product product) {
        // Tìm advertisement đang active cho sản phẩm này
        Advertisement activeAd = advertisementRepository
                .findActiveAdvertisementByProductId(product.getProductId(), LocalDate.now())
                .orElse(null);

        if (activeAd == null || activeAd.getDiscountValue() == null) {
            return product.getPrice(); // Không có khuyến mãi
        }

        BigDecimal originalPrice = product.getPrice();
        BigDecimal discountValue = activeAd.getDiscountValue();

        if (activeAd.getDiscountType() == DiscountType.PERCENTAGE) {
            // Giảm theo %
            BigDecimal discount = originalPrice.multiply(discountValue).divide(BigDecimal.valueOf(100));
            return originalPrice.subtract(discount);
        } else {
            // Giảm số tiền cố định
            BigDecimal discountedPrice = originalPrice.subtract(discountValue);
            return discountedPrice.max(BigDecimal.ZERO); // Không âm
        }
    }

    public void debugActiveAdvertisement(Long productId) {
        System.out.println("=== Debug Active Advertisement ===");
        LocalDate today = LocalDate.now();
        System.out.println("Today: " + today);
        System.out.println("Product ID: " + productId);

        // Lấy tất cả advertisement của product này
        List<Advertisement> ads = advertisementRepository.findByProduct_ProductId(productId);
        System.out.println("All advertisements for this product:");
        for (Advertisement a : ads) {
            System.out.println("ID: " + a.getId() +
                    ", Status: " + a.getStatus() +
                    ", Start: " + a.getStartDate() +
                    ", End: " + a.getEndDate() +
                    ", Discount: " + a.getDiscountValue());
        }

        // Thử gọi query active
        Optional<Advertisement> activeAd = advertisementRepository
                .findActiveAdvertisementByProductId(productId, today);

        if (activeAd.isPresent()) {
            System.out.println("Active advertisement found: ID " + activeAd.get().getId());
        } else {
            System.out.println("No active advertisement matches the conditions!");
        }
    }

}
