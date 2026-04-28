package com.cosmetics.dto.request;

import lombok.Data;
import jakarta.validation.constraints.Email;

@Data
public class UpdateUserRequest {
    @Email(message = "Email không hợp lệ")
    private String email;
    
    private String phone;
    private String firstName;
    private String lastName;
    private String country;
    private String address;
    private String city;
    private String postalCode;
}