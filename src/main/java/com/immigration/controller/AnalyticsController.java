package com.immigration.controller;

import com.immigration.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final UserRepository userRepo;
    private final VisaCaseRepository visaCaseRepo;
    private final DocumentRepository docRepo;
    private final PaymentRepository paymentRepo;
    private final AppointmentRepository appointmentRepo;
    private final EligibilityRepository eligRepo;

    public AnalyticsController(UserRepository userRepo,
                               VisaCaseRepository visaCaseRepo,
                               DocumentRepository docRepo,
                               PaymentRepository paymentRepo,
                               AppointmentRepository appointmentRepo,
                               EligibilityRepository eligRepo) {
        this.userRepo = userRepo;
        this.visaCaseRepo = visaCaseRepo;
        this.docRepo = docRepo;
        this.paymentRepo = paymentRepo;
        this.appointmentRepo = appointmentRepo;
        this.eligRepo = eligRepo;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> overview() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalUsers", userRepo.count());
        data.put("totalClients", userRepo.countByRole("CLIENT"));
        data.put("totalVisaCases", visaCaseRepo.count());
        data.put("totalDocuments", docRepo.count());
        data.put("totalAppointments", appointmentRepo.count());
        data.put("totalPayments", paymentRepo.count());
        data.put("pendingDocuments", docRepo.countByStatus("Pending"));
        data.put("approvedDocuments", docRepo.countByStatus("Approved"));
        data.put("rejectedDocuments", docRepo.countByStatus("Rejected"));
        data.put("scheduledAppointments", appointmentRepo.countByStatus("Scheduled"));
        data.put("eligibleChecks", eligRepo.countByResult("Eligible"));
        data.put("notEligibleChecks", eligRepo.countByResult("Not Eligible"));
        return ResponseEntity.ok(data);
    }

    @GetMapping("/country-breakdown")
    public ResponseEntity<Map<String, Long>> countryBreakdown() {
        List<Object[]> rows = visaCaseRepo.countByCountry();
        Map<String, Long> map = new LinkedHashMap<>();
        for (Object[] row : rows) {
            String country = row[0] != null ? (String) row[0] : "Unknown";
            Long count = (Long) row[1];
            map.put(country, count);
        }
        return ResponseEntity.ok(map);
    }

    @GetMapping("/stage-distribution")
    public ResponseEntity<Map<String, Long>> stageDistribution() {
        List<Object[]> rows = visaCaseRepo.stageCounts();
        Map<String, Long> map = new LinkedHashMap<>();
        for (Object[] row : rows) {
            String stage = row[0] != null ? (String) row[0] : "Unknown";
            Long count = (Long) row[1];
            map.put(stage, count);
        }
        return ResponseEntity.ok(map);
    }

    @GetMapping("/document-stats")
    public ResponseEntity<Map<String, Long>> documentStats() {
        Map<String, Long> map = new LinkedHashMap<>();
        map.put("Pending", docRepo.countByStatus("Pending"));
        map.put("Approved", docRepo.countByStatus("Approved"));
        map.put("Rejected", docRepo.countByStatus("Rejected"));
        return ResponseEntity.ok(map);
    }

    @GetMapping("/appointment-stats")
    public ResponseEntity<Map<String, Object>> appointmentStats() {
        Map<String, Object> data = new LinkedHashMap<>();

        // By status
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (Object[] row : appointmentRepo.countByStatusGrouped()) {
            byStatus.put((String) row[0], (Long) row[1]);
        }
        data.put("byStatus", byStatus);

        // By type
        Map<String, Long> byType = new LinkedHashMap<>();
        for (Object[] row : appointmentRepo.countByTypeGrouped()) {
            byType.put((String) row[0], (Long) row[1]);
        }
        data.put("byType", byType);

        return ResponseEntity.ok(data);
    }

    @GetMapping("/monthly-trend")
    public ResponseEntity<Map<String, Long>> monthlyTrend() {
        List<Object[]> rows = visaCaseRepo.monthlyTrend();
        Map<String, Long> map = new LinkedHashMap<>();
        for (Object[] row : rows) {
            String month = String.valueOf(row[0]);
            Long count = (Long) row[1];
            map.put(month, count);
        }
        return ResponseEntity.ok(map);
    }
}
