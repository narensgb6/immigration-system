package com.immigration.controller;

import com.immigration.service.EligibilityService;
import com.immigration.entity.Eligibility;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/eligibility")
public class EligibilityController {

    private final EligibilityService service;

    public EligibilityController(EligibilityService service) {
        this.service = service;
    }

    @GetMapping("/check")
    public Map<String, Object> check(
            @RequestParam(name = "email", required = false) String email,
            @RequestParam(name = "country", defaultValue = "Canada") String country,
            @RequestParam(name = "visaType", defaultValue = "General") String visaType,
            @RequestParam("age") int age,
            @RequestParam("ielts") double ielts,
            @RequestParam("experience") int experience,
            @RequestParam(name = "education", defaultValue = "Bachelor") String education,
            @RequestParam(name = "salary", required = false) Integer salary,
            @RequestParam(name = "hasJobOffer", required = false) Boolean hasJobOffer) {

        return service.checkAndSave(email, country, visaType, age, ielts, experience, education, salary, hasJobOffer);
    }

    @GetMapping("/result")
    public ResponseEntity<Eligibility> getByEmail(@RequestParam("email") String email) {
        return service.getLatestByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
