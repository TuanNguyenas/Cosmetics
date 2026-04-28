package com.cosmetics.dto.request;

import com.cosmetics.enums.CustomerStatus;
import lombok.Data;

@Data
public class UserFilter {
    private CustomerStatus status;
}
