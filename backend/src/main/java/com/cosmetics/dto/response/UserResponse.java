package com.cosmetics.dto.response;

import com.cosmetics.enums.CustomerStatus;
import com.cosmetics.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private String phone;
    private Role role;
    private LocalDateTime createAt;
    private LocalDateTime updateAt;

    // Các field tùy chọn (có thể null nếu không có trong database)
    private String fName;
    private String lName;
    private String address;
}
