package com.immigration.controller;

import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/ai")
public class AIController {

    @PostMapping("/chat")
    public Map<String, String> chat(@RequestBody Map<String, String> request) {
        String userMsg = request.getOrDefault("message", "").toLowerCase();
        String response;

        if (userMsg.contains("canada")) {
            response = "Canada offers various paths like Express Entry and PNP. For a Student Visa, you'll need a Letter of Acceptance from a DLI.";
        } else if (userMsg.contains("australia")) {
            response = "Australia's points-based system requires a minimum of 65 points for Skillselect (189/190/491).";
        } else if (userMsg.contains("uk") || userMsg.contains("britain")) {
            response = "The UK Skilled Worker visa requires a job offer from an approved sponsor and meeting the salary threshold.";
        } else if (userMsg.contains("usa") || userMsg.contains("america")) {
            response = "The USA has various categories like H-1B (Specialty Occupation) or EB-2 NIW for professionals with advanced degrees.";
        } else if (userMsg.contains("hi") || userMsg.contains("hello")) {
            response = "Hello! I am your ImmigrationPro AI Assistant. How can I help you with your visa query today?";
        } else {
            response = "I'm here to help with immigration queries for Canada, Australia, UK, and USA. What would you like to know?";
        }

        Map<String, String> res = new HashMap<>();
        res.put("response", response);
        res.put("status", "success");
        return res;
    }
}
