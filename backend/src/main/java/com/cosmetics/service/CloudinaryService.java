package com.cosmetics.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j  // THÊM dòng này nếu chưa có
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService(
            @Value("${cloudinary.cloud_name}") String cloudName,
            @Value("${cloudinary.api_key}") String apiKey,
            @Value("${cloudinary.api_secret}") String apiSecret) {
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret));
    }

    // ============ CODE CŨ (GIỮ NGUYÊN) ============
    public String uploadFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File không được null hoặc rỗng");
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.emptyMap());

        // Ưu tiên secure_url, nếu không có thì dùng url
        String url = null;
        if (uploadResult.containsKey("secure_url") && uploadResult.get("secure_url") != null) {
            url = uploadResult.get("secure_url").toString();
        } else if (uploadResult.containsKey("url") && uploadResult.get("url") != null) {
            url = uploadResult.get("url").toString();
        }

        if (url == null || url.trim().isEmpty()) {
            throw new IOException("Cloudinary không trả về URL hợp lệ. Upload result: " + uploadResult);
        }

        return url;
    }

    // ============ CODE MỚI (THÊM VÀO ĐÂY) ============
    
    /**
     * Upload image to Cloudinary với folder riêng và return cả URL + publicId
     * @param file - MultipartFile image
     * @param folder - Cloudinary folder (advertisements, banners, etc.)
     * @return Map với "url" và "publicId"
     */
    public Map<String, String> uploadImage(MultipartFile file, String folder) throws IOException {
        // Validate file
        validateImage(file);

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null ? 
            originalFilename.substring(originalFilename.lastIndexOf(".")) : "";
        String publicId = folder + "/" + UUID.randomUUID() + fileExtension;

        // Upload to Cloudinary
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(),
            ObjectUtils.asMap(
                "public_id", publicId,
                "resource_type", "image",
                "folder", folder,
                "overwrite", false
            )
        );

        String url = (String) uploadResult.get("secure_url");
        String cloudinaryPublicId = (String) uploadResult.get("public_id");

        if (log.isInfoEnabled()) {
            log.info("Image uploaded successfully: {}", url);
        }

        return Map.of(
            "url", url,
            "publicId", cloudinaryPublicId
        );
    }

    /**
     * Delete image from Cloudinary
     * @param publicId - Cloudinary public ID
     */
    public void deleteImage(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return;
        }

        try {
            Map result = cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            if (log.isInfoEnabled()) {
                log.info("Image deleted: {} - Result: {}", publicId, result.get("result"));
            }
        } catch (IOException e) {
            if (log.isErrorEnabled()) {
                log.error("Error deleting image: {}", publicId, e);
            }
            throw new RuntimeException("Failed to delete image from Cloudinary", e);
        }
    }

    /**
     * Validate uploaded image
     */
    private void validateImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is required");
        }

        // Check file size (max 5MB)
        long maxSize = 5 * 1024 * 1024; // 5MB
        if (file.getSize() > maxSize) {
            throw new IllegalArgumentException("Image size must not exceed 5MB");
        }

        // Check content type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image (JPEG, PNG, GIF, WebP)");
        }

        // Allowed formats
        String[] allowedFormats = {"image/jpeg", "image/png", "image/gif", "image/webp"};
        boolean isAllowed = false;
        for (String format : allowedFormats) {
            if (contentType.equals(format)) {
                isAllowed = true;
                break;
            }
        }

        if (!isAllowed) {
            throw new IllegalArgumentException("Only JPEG, PNG, GIF, and WebP images are allowed");
        }
    }
}