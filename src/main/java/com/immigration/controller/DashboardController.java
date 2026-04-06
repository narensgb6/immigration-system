package com.immigration.controller;

import com.immigration.repository.EligibilityRepository;
import com.immigration.repository.UserRepository;
import com.immigration.repository.DocumentRepository;
import com.immigration.repository.VisaCaseRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.immigration.dto.UserResponse;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final UserRepository userRepo;
    private final DocumentRepository docRepo;
    private final EligibilityRepository eligRepo;
    private final VisaCaseRepository visaRepo;

    public DashboardController(UserRepository userRepo,
                               DocumentRepository docRepo,
                               EligibilityRepository eligRepo,
                               VisaCaseRepository visaRepo) {
        this.userRepo = userRepo;
        this.docRepo = docRepo;
        this.eligRepo = eligRepo;
        this.visaRepo = visaRepo;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {

        Map<String, Object> map = new HashMap<>();
        map.put("totalUsers", userRepo.count());
        map.put("totalClients", userRepo.countByRole("CLIENT"));
        map.put("pendingDocs", docRepo.countByStatus("Pending"));
        map.put("eligibleCount", eligRepo.countByResult("Eligible"));
        map.put("totalVisaCases", visaRepo.count());

        return map;
    }

    @GetMapping("/clients")
    public List<UserResponse> getClients() {
        return userRepo.findAll().stream()
                .filter(u -> "CLIENT".equals(u.getRole()))
                .map(u -> {
                    var visaOpt = visaRepo.findByClientEmail(u.getEmail());
                    String stage = visaOpt.map(v -> v.getStage()).orElse("No Case");
                    Long visaId = visaOpt.map(v -> v.getId()).orElse(null);
                    return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole(), stage, visaId);
                })
                .toList();
    }

    @GetMapping("/visa-stats")
    public ResponseEntity<Map<String, Long>> getVisaStats() {
        List<Object[]> rows = visaRepo.stageCounts();
        Map<String, Long> map = new LinkedHashMap<>();

        for (Object[] row : rows) {
            String stage = (String) row[0];
            Long count = (Long) row[1];
            map.put(stage == null ? "Unknown" : stage, count);
        }
        return ResponseEntity.ok(map);
    }
}
