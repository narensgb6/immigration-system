package com.immigration.controller;

import com.immigration.entity.VisaPolicy;
import com.immigration.repository.VisaPolicyRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.annotation.PostConstruct;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/policies")
public class VisaPolicyController {

    private final VisaPolicyRepository repo;

    public VisaPolicyController(VisaPolicyRepository repo) {
        this.repo = repo;
    }

    @PostConstruct
    public void seedData() {
        if (repo.count() == 0) {
            VisaPolicy canada = new VisaPolicy();
            canada.setCountry("Canada");
            canada.setVisaType("Express Entry PR");
            canada.setDescription("Permanent Residency pathway for skilled workers.");
            canada.setRequirements("- ECA & Language Assessment\n- Minimum CLB 7\n- CRS Score > 470\n- Proof of Funds");
            canada.setFees(1500.0);
            canada.setProcessingTimeInfo("6 Months");
            repo.save(canada);

            VisaPolicy uk = new VisaPolicy();
            uk.setCountry("United Kingdom");
            uk.setVisaType("Global Talent Visa");
            uk.setDescription("Fast-track visa for highly skilled tech professionals.");
            uk.setRequirements("- Tech Nation Endorsement\n- 5+ Years Experience\n- Portfolio of impact\n- No NHS debt");
            uk.setFees(1200.0);
            uk.setProcessingTimeInfo("3 - 8 Weeks");
            repo.save(uk);
        }
    }

    @GetMapping("/all")
    public List<VisaPolicy> getAll() {
        return repo.findAll();
    }

    @GetMapping("/search")
    public List<VisaPolicy> getByCountry(@RequestParam("country") String country) {
        return repo.findByCountryIgnoreCase(country);
    }

    @PostMapping
    public ResponseEntity<VisaPolicy> create(@RequestBody VisaPolicy policy) {
        return ResponseEntity.ok(repo.save(policy));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VisaPolicy> update(@PathVariable Long id, @RequestBody VisaPolicy input) {
        return repo.findById(id).map(existing -> {
            if (input.getCountry() != null) existing.setCountry(input.getCountry());
            if (input.getVisaType() != null) existing.setVisaType(input.getVisaType());
            if (input.getDescription() != null) existing.setDescription(input.getDescription());
            if (input.getRequirements() != null) existing.setRequirements(input.getRequirements());
            if (input.getFees() != null) existing.setFees(input.getFees());
            if (input.getProcessingTimeInfo() != null) existing.setProcessingTimeInfo(input.getProcessingTimeInfo());
            return ResponseEntity.ok(repo.save(existing));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
