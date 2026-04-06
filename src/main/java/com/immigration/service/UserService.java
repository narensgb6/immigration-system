package com.immigration.service;

import com.immigration.dto.LoginRequest;
import com.immigration.dto.RegisterRequest;
import com.immigration.dto.UserResponse;
import com.immigration.entity.User;
import com.immigration.entity.Client;
import com.immigration.repository.ClientRepository;
import com.immigration.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository repo;
    private final ClientRepository clientRepo;
    private final PasswordEncoder encoder;

    public UserService(UserRepository repo, ClientRepository clientRepo, PasswordEncoder encoder) {
        this.repo = repo;
        this.clientRepo = clientRepo;
        this.encoder = encoder;
    }

    @Transactional
    public UserResponse register(RegisterRequest req) {
        if (repo.findByEmail(req.email).isPresent()) {
            return null;
        }

        User u = new User();
        u.setName(req.name);
        u.setEmail(req.email);
        u.setRole(req.role);
        u.setPassword(encoder.encode(req.password));
        u.setActive(true);

        User saved = repo.save(u);

        // Auto-provision Client record if role is CLIENT
        if ("CLIENT".equalsIgnoreCase(saved.getRole())) {
            Client client = new Client();
            client.setUser(saved);
            client.setAge(25); 
            client.setExperience(2);
            client.setEducation("Bachelor");
            clientRepo.save(client);
        }

        return new UserResponse(saved.getId(), saved.getName(), saved.getEmail(), saved.getRole());
    }

    public UserResponse login(LoginRequest req) {
        User u = repo.findByEmail(req.email).orElse(null);
        if (u == null || !u.isActive() || !encoder.matches(req.password, u.getPassword())) {
            return null; // Handle silently in controller
        }
        return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole());
    }
}
