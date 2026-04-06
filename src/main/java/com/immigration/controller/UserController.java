package com.immigration.controller;

import com.immigration.dto.ChangePasswordRequest;
import com.immigration.dto.ProfileUpdateRequest;
import com.immigration.dto.RegisterRequest;
import com.immigration.dto.UserResponse;
import com.immigration.entity.User;
import com.immigration.repository.UserRepository;
import com.immigration.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService service;
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;

    public UserController(UserService service, UserRepository userRepo, PasswordEncoder encoder) {
        this.service = service;
        this.userRepo = userRepo;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        UserResponse response = service.register(req);
        if (response == null) {
            return ResponseEntity.ok()
                    .body(Map.of("success", false, "message", "Email already registered"));
        }
        return ResponseEntity.ok()
                .body(Map.of("success", true, "user", response));
    }

    @GetMapping("/recent")
    public List<UserResponse> recent() {
        return userRepo.findTop5ByOrderByIdDesc()
                .stream()
                .map(u -> new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole()))
                .toList();
    }

    /**
     * Get user profile by email.
     */
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestParam String email) {
        return userRepo.findByEmail(email)
                .map(u -> ResponseEntity.ok(Map.of(
                        "id", u.getId(),
                        "name", u.getName(),
                        "email", u.getEmail(),
                        "role", u.getRole(),
                        "active", u.isActive(),
                        "createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : ""
                )))
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Update user profile (name).
     */
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody ProfileUpdateRequest req) {
        User user = userRepo.findByEmail(req.email).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "User not found"));
        }
        user.setName(req.name);
        userRepo.save(user);
        return ResponseEntity.ok(Map.of("success", true, "message", "Profile updated successfully"));
    }

    /**
     * Change password with old password verification.
     */
    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        User user = userRepo.findByEmail(req.email).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "User not found"));
        }
        if (!encoder.matches(req.currentPassword, user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Current password is incorrect"));
        }
        user.setPassword(encoder.encode(req.newPassword));
        userRepo.save(user);
        return ResponseEntity.ok(Map.of("success", true, "message", "Password changed successfully"));
    }
}
