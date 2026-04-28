// package com.cosmetics.controller;

// import com.cosmetics.dto.request.*;
// import com.cosmetics.dto.response.AuthResponse;

// import com.cosmetics.model.User;
// import com.cosmetics.service.Impl.auth.AuthService;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.ResponseEntity;

// import org.springframework.web.bind.annotation.*;

// @RestController
// @RequestMapping("${api.prefix}/auth")
// @CrossOrigin(origins = "*")
// public class AuthController {
// @Autowired
// private AuthService authService;

// @PostMapping("/login")
// public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request)
// {
// try {
// AuthResponse response = authService.login(request);
// return ResponseEntity.ok(response);
// } catch (Exception e) {
// return ResponseEntity.badRequest()
// .body(new AuthResponse(null, null, e.getMessage()));
// }
// }

// @PostMapping("/register/user")
// public ResponseEntity<AuthResponse> registerUser(@RequestBody
// UserRegistrationRequest request) {
// try {
// AuthResponse response = authService.registerUser(request);
// return ResponseEntity.ok(response);
// } catch (Exception e) {
// return ResponseEntity.badRequest()
// .body(new AuthResponse(null, null, e.getMessage()));
// }
// }

// }