package com.immigration.controller;

import com.immigration.dto.LoginRequest;
import com.immigration.dto.UserResponse;
import com.immigration.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService service;
    public AuthController(UserService service) { this.service = service; }

    @PostMapping("/login")
    public org.springframework.http.ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        UserResponse response = service.login(req);
        if (response == null) {
            return org.springframework.http.ResponseEntity.ok()
                    .body(java.util.Map.of("success", false, "message", "Invalid email or password"));
        }
        return org.springframework.http.ResponseEntity.ok()
                .body(java.util.Map.of("success", true, "user", response));
    }
}
