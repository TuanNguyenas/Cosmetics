package com.cosmetics.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CustomerStatsResponse {
    private Long totalCustomers;
    private Long newCustomersThisMonth;
    private Long activeCustomers;
}
