package com.cosmetics.dto.response;

import com.cosmetics.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private String token;
    private Role role;
    private Long id;
    private String message;

    public AuthResponse(Role role, Long id, String message) {
        this.role = role;
        this.id = id;
        this.message = message;
    }
}

