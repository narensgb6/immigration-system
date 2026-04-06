package com.immigration.service;

import com.immigration.dto.VisaApplyRequest;
import com.immigration.entity.Notification;
import com.immigration.entity.VisaCase;
import com.immigration.entity.VisaStatusHistory;
import com.immigration.repository.NotificationRepository;
import com.immigration.repository.VisaCaseRepository;
import com.immigration.repository.VisaStatusHistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class VisaService {

    private final VisaCaseRepository repo;
    private final VisaStatusHistoryRepository historyRepo;
    private final NotificationRepository notifRepo;
    private final EmailService emailService;
    private final com.immigration.repository.AppointmentRepository appointmentRepo;

    public VisaService(VisaCaseRepository repo,
                       VisaStatusHistoryRepository historyRepo,
                       NotificationRepository notifRepo,
                       EmailService emailService,
                       com.immigration.repository.AppointmentRepository appointmentRepo) {
        this.repo = repo;
        this.historyRepo = historyRepo;
        this.notifRepo = notifRepo;
        this.emailService = emailService;
        this.appointmentRepo = appointmentRepo;
    }

    public VisaCase apply(VisaApplyRequest req) {
        VisaCase v = repo.findByClientEmailIgnoreCase(req.clientEmail).orElseGet(VisaCase::new);
        v.setClientEmail(req.clientEmail);
        v.setCountry(req.country);
        v.setVisaType(req.visaStream);
        v.setStage("Applied");
        VisaCase saved = repo.save(v);

        recordHistory(saved, "Applied", req.clientEmail);

        // Notify admin
        emailService.notifyAdmin(
                "New Immigration Registration: " + req.fullName,
                "A new immigration application has been registered.\n\n" +
                "Applicant: " + req.fullName + "\n" +
                "Passport: " + req.passport + "\n" +
                "Email: " + req.clientEmail
        );

        // Notify client
        emailService.notifyClient(req.clientEmail,
                "Application Received: " + req.country + " Immigration",
                "Dear " + req.fullName + ",\n\n" +
                "Your application for " + req.country + " (" + req.visaStream + ") has been successfully received.\n" +
                "Current Status: Applied\n\n" +
                "We will notify you of any further status updates.\n\n" +
                "Best regards,\nImmigrationPro Support Team"
        );

        // System notification
        createNotification("New application from " + req.fullName + " (" + req.country + ")",
                "VISA", req.clientEmail);

        return saved;
    }

    public VisaCase saveOrUpdate(VisaCase input) {
        if (input.getClientEmail() == null || input.getClientEmail().isBlank()) {
            throw new RuntimeException("clientEmail is required");
        }

        VisaCase v = repo.findByClientEmail(input.getClientEmail())
                .orElseGet(VisaCase::new);

        String oldStage = v.getStage();

        v.setClientEmail(input.getClientEmail());
        v.setCountry(input.getCountry());
        v.setVisaType(input.getVisaType());

        if (input.getStage() != null && !input.getStage().isBlank()) {
            v.setStage(input.getStage());
        }

        VisaCase saved = repo.save(v);

        String newStage = saved.getStage();
        if (newStage != null && (oldStage == null || !oldStage.equals(newStage))) {
            recordHistory(saved, newStage,
                    input.getActorEmail() != null ? input.getActorEmail() : "System / Self");

            // Emails
            emailService.notifyAdmin(
                    "Visa Case Update: " + saved.getClientEmail(),
                    "A visa case has been updated.\nEmail: " + saved.getClientEmail() + "\nStage: " + saved.getStage()
            );
            emailService.notifyClient(saved.getClientEmail(),
                    "Immigration Application Status Update",
                    "Dear Applicant,\n\nYour application status for " + saved.getCountry() + " has been updated.\n" +
                    "New Status: " + saved.getStage() + "\n\nThank you for using our services.\n\n" +
                    "Best regards,\nImmigrationPro Support Team"
            );

            createNotification("Application updated to " + saved.getStage(), "VISA", saved.getClientEmail());
        }

        return saved;
    }

    public List<VisaCase> findAll() {
        return repo.findAll();
    }

    public Optional<VisaCase> findByEmail(String email) {
        return repo.findByClientEmail(email);
    }

    public List<VisaStatusHistory> getHistory(Long visaCaseId) {
        return historyRepo.findByVisaCaseIdOrderByChangedAtDesc(visaCaseId);
    }

    public VisaCase scheduleBiometrics(Long id, Map<String, String> payload) {
        String date = payload.get("date");
        String location = payload.get("location");

        VisaCase v = repo.findById(id).orElseThrow(() ->
                new RuntimeException("No visa case found for id: " + id));

        String email = v.getClientEmail();

        v.setBiometricDate(date);
        v.setBiometricLocation(location);
        v.setStage("Interview Scheduled");

        VisaCase saved = repo.save(v);

        com.immigration.entity.Appointment appt = new com.immigration.entity.Appointment();
        appt.setClientEmail(email);
        appt.setType("Biometric");
        appt.setLocation(location);
        appt.setVisaCase(saved);
        try {
            if (!date.contains("T")) {
                appt.setScheduledDate(java.time.LocalDateTime.parse(date + "T09:00:00"));
            } else {
                appt.setScheduledDate(java.time.LocalDateTime.parse(date));
            }
        } catch (Exception e) {
            appt.setScheduledDate(java.time.LocalDateTime.now().plusDays(3));
        }
        appointmentRepo.save(appt);

        recordHistory(saved, "Interview Scheduled: " + location + " on " + date,
                payload.get("actorEmail") != null ? payload.get("actorEmail") : email);
        createNotification("Biometric Interview Scheduled at " + location, "VISA", email);

        return saved;
    }

    public VisaCase updateStatus(Long id, Map<String, String> payload) {
        String newStage = payload.get("stage");
        String note = payload.get("note");

        VisaCase v = repo.findById(id).orElseThrow(() -> new RuntimeException("Visa Case Not Found"));
        v.setStage(newStage);
        VisaCase saved = repo.save(v);

        recordHistory(saved, newStage + (note != null ? ": " + note : ""),
                payload.get("actorEmail") != null ? payload.get("actorEmail") : "Administrator");
        createNotification("Case Status Updated: " + newStage, "VISA", v.getClientEmail());

        return saved;
    }

    /**
     * Bulk update stage for multiple visa case IDs.
     */
    public List<VisaCase> bulkUpdateStatus(List<Long> ids, String newStage, String actorEmail) {
        return ids.stream().map(id -> {
            VisaCase v = repo.findById(id).orElseThrow(() ->
                    new RuntimeException("Visa Case Not Found: " + id));
            v.setStage(newStage);
            VisaCase saved = repo.save(v);
            recordHistory(saved, newStage,
                    actorEmail != null ? actorEmail : "Administrator (Bulk)");
            createNotification("Case Status Updated: " + newStage, "VISA", v.getClientEmail());
            return saved;
        }).toList();
    }

    private void recordHistory(VisaCase visaCase, String stage, String updatedBy) {
        VisaStatusHistory h = new VisaStatusHistory();
        h.setVisaCase(visaCase);
        h.setStage(stage);
        h.setUpdatedBy(updatedBy);
        historyRepo.save(h);
    }

    private void createNotification(String message, String type, String clientEmail) {
        try {
            Notification n = new Notification();
            n.setMessage(message);
            n.setType(type);
            n.setClientEmail(clientEmail);
            notifRepo.save(n);
        } catch (Exception e) {
            System.err.println("Notification save failed: " + e.getMessage());
        }
    }
}
