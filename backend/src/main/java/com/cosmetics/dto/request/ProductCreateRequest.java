package com.cosmetics.dto.request;

import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

@Getter
@Setter
public class ProductCreateRequest {
    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private int totalQuantity;
    private int remainingQuantity;
    private int pendingQuantity;
    private String thumbnail; // Giữ lại để tương thích, nhưng ưu tiên thumbnailFile
    private MultipartFile thumbnailFile; // File ảnh thumbnail để upload
}
