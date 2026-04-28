package com.cosmetics.dto.request;

import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Getter
@Setter
public class ReviewRequest {
    private String comment;
    private int star;
    private List<MultipartFile> images;
}
