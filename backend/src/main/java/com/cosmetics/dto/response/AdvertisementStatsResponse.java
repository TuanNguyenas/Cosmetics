package com.cosmetics.dto.response;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementStatsResponse {
    private Long total;
    private Long active;
    private Long totalViews;
    private Long totalClicks;
}