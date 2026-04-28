package com.cosmetics.dto.request;

import lombok.Data;

@Data
public class UserRegistrationRequest {
    private String fullName;
    private String username;
    private String password;
    private String email;
}
