package com.cosmetics.controller.auth;

import com.cosmetics.dto.request.*;
import com.cosmetics.dto.response.AuthResponse;
import com.cosmetics.dto.response.UserResponse;
import com.cosmetics.service.Impl.auth.AuthService;
import com.cosmetics.service.Impl.auth.CustomUserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("${api.prefix}/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    @Autowired
    private AuthService authService;

    @PostMapping("/register/user")
    public ResponseEntity<AuthResponse> registerUser(@RequestBody UserRegistrationRequest request) {
        try {
            AuthResponse response = authService.registerUser(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new AuthResponse(null, null, e.getMessage()));
        }
    }


    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new AuthResponse(null, null, e.getMessage()));
        }
    }

    @GetMapping("/information")
    public ResponseEntity<UserResponse> getUserInformation(@AuthenticationPrincipal CustomUserDetails userDetails) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).build();
            }
            UserResponse userInfo = authService.getUserInfo(userDetails.getId());
            return ResponseEntity.ok(userInfo);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }


    @PutMapping("/update/information")
    public ResponseEntity<UserResponse> updateUserInformation(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody UpdateInformationRequest request) {
        try {
            if (userDetails == null) {
                return ResponseEntity.status(401).build();
            }
            UserResponse updated = authService.updateInformation(userDetails.getId(), request);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }


}
