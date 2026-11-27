package com.notesapp.controller;

import com.notesapp.dto.AuthResponse;
import com.notesapp.dto.LoginRequest;
import com.notesapp.dto.SignupRequest;
import com.notesapp.model.Category;
import com.notesapp.model.User;
import com.notesapp.repository.CategoryRepository;
import com.notesapp.repository.UserRepository;
import com.notesapp.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepo;
    private final CategoryRepository categoryRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepo,
            CategoryRepository categoryRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepo = userRepo;
        this.categoryRepo = categoryRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody SignupRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        if (userRepo.existsByEmail(normalizedEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account with this email already exists"));
        }

        User user = new User(
                req.getName().trim(),
                normalizedEmail,
                passwordEncoder.encode(req.getPassword())
        );
        user = userRepo.save(user);

        // Give every new user a couple of starter folders matching the UI
        categoryRepo.save(new Category(user.getId(), "Personal", "#6B4EFF"));
        categoryRepo.save(new Category(user.getId(), "Academic", "#5B8DEF"));
        categoryRepo.save(new Category(user.getId(), "Work", "#FF8A65"));

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        AuthResponse.UserInfo info = new AuthResponse.UserInfo(user.getId(), user.getName(), user.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(token, info));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        User user = userRepo.findByEmail(normalizedEmail).orElse(null);

        if (user == null || !passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        AuthResponse.UserInfo info = new AuthResponse.UserInfo(user.getId(), user.getName(), user.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, info));
    }
}
