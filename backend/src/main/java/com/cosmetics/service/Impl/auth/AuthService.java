package com.cosmetics.service.Impl.auth;

import com.cosmetics.dto.request.*;
import com.cosmetics.dto.response.AuthResponse;
import com.cosmetics.dto.response.UserResponse;
import com.cosmetics.enums.Role;
import com.cosmetics.exception.ResourceNotFoundException;
import com.cosmetics.model.auth.User;
import com.cosmetics.repository.auth.UserRepository;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.cosmetics.util.JwtUtil;
import java.util.Optional;


@Service
@RequiredArgsConstructor
public class AuthService {
    private final ModelMapper modelMapper;
    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthResponse registerUser(UserRegistrationRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }


        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER); 
        user.setFullName(request.getFullName());

        User savedUser = userRepository.save(user);

        String token = jwtUtil.generateToken(savedUser.getUsername(), Role.USER.name(), savedUser.getId());
        return new AuthResponse(token, Role.USER, savedUser.getId(), "User registered successfully");
    }

    // Login for both User and Admin
    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

            // Check if user exists
            Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name(), user.getId());
                return new AuthResponse(token, user.getRole(), user.getId(), "Login successful");
            }


            throw new RuntimeException("User not found");

        } catch (BadCredentialsException e) {
            throw new RuntimeException("Invalid credentials");
        }
    }

    public UserResponse getUserInfo(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found!"));
        return modelMapper.map(user, UserResponse.class);
    }

    public UserResponse updateInformation(Long userId, UpdateInformationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found!"));

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            user.setEmail(request.getEmail().trim());
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            user.setPhone(request.getPhone().trim());
        }
        if (request.getFName() != null && !request.getFName().isBlank()) {
            user.setFName(request.getFName().trim());
        }
        if (request.getLName() != null && !request.getLName().isBlank()) {
            user.setLName(request.getLName().trim());
        }

        User saved = userRepository.save(user);
        return modelMapper.map(saved, UserResponse.class);
    }
}