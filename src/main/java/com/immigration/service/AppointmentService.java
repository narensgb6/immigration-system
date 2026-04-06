package com.immigration.service;

import com.immigration.entity.Appointment;
import com.immigration.entity.Notification;
import com.immigration.repository.AppointmentRepository;
import com.immigration.repository.NotificationRepository;
import com.immigration.repository.VisaCaseRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository repo;
    private final VisaCaseRepository visaCaseRepo;
    private final NotificationRepository notifRepo;
    private final EmailService emailService;
    private final com.immigration.repository.VisaStatusHistoryRepository historyRepo;

    public AppointmentService(AppointmentRepository repo,
                              VisaCaseRepository visaCaseRepo,
                              NotificationRepository notifRepo,
                              EmailService emailService,
                              com.immigration.repository.VisaStatusHistoryRepository historyRepo) {
        this.repo = repo;
        this.visaCaseRepo = visaCaseRepo;
        this.notifRepo = notifRepo;
        this.emailService = emailService;
        this.historyRepo = historyRepo;
    }

    public Appointment create(Appointment appointment) {
        // Link to visa case if possible
        if (appointment.getClientEmail() != null) {
            visaCaseRepo.findByClientEmailIgnoreCase(appointment.getClientEmail())
                    .ifPresent(appointment::setVisaCase);
        }

        Appointment saved = repo.save(appointment);

        // Notify
        createNotification(
                appointment.getType() + " appointment requested for " + appointment.getLocation() + ". Waiting for admin approval.",
                "APPOINTMENT", appointment.getClientEmail());

        return saved;
    }

    public List<Appointment> findAll() {
        return repo.findAll();
    }

    public List<Appointment> findByClientEmail(String email) {
        return repo.findByClientEmailOrderByScheduledDateDesc(email);
    }

    public List<Appointment> findByDateRange(LocalDateTime start, LocalDateTime end) {
        return repo.findByScheduledDateBetweenOrderByScheduledDateAsc(start, end);
    }

    public Appointment update(Long id, Appointment input) {
        Appointment existing = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found: " + id));

        if (input.getType() != null) existing.setType(input.getType());
        if (input.getScheduledDate() != null) existing.setScheduledDate(input.getScheduledDate());
        if (input.getLocation() != null) existing.setLocation(input.getLocation());
        if (input.getStatus() != null) {
            existing.setStatus(input.getStatus());
            if ("Completed".equals(input.getStatus()) && existing.getVisaCaseId() != null) {
                visaCaseRepo.findById(existing.getVisaCaseId()).ifPresent(vc -> {
                    if ("Interview Scheduled".equals(vc.getStage())) {
                        vc.setStage("Approved");
                        visaCaseRepo.save(vc);

                        com.immigration.entity.VisaStatusHistory h = new com.immigration.entity.VisaStatusHistory();
                        h.setVisaCase(vc);
                        h.setStage("Approved");
                        h.setUpdatedBy("Admin (Appointments)");
                        historyRepo.save(h);

                        createNotification("Case Status Updated: Approved", "VISA", vc.getClientEmail());
                    }
                });
            }
        }
        if (input.getNotes() != null) existing.setNotes(input.getNotes());

        return repo.save(existing);
    }

    public Appointment approve(Long id) {
        Appointment existing = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        existing.setStatus("Scheduled");
        Appointment saved = repo.save(existing);

        String msg = "Your " + saved.getType() + " appointment at " + saved.getLocation() + " on " 
                   + saved.getScheduledDate().toString() + " is APPROVED.";
        createNotification(msg, "APPOINTMENT", saved.getClientEmail());
        emailService.notifyClient(saved.getClientEmail(), "Appointment Approved", msg);

        return saved;
    }

    public Appointment cancel(Long id) {
        Appointment appointment = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found: " + id));
        appointment.setStatus("Cancelled");
        Appointment saved = repo.save(appointment);

        createNotification(
                appointment.getType() + " appointment cancelled",
                "APPOINTMENT", appointment.getClientEmail());

        return saved;
    }

    public List<String> getAvailableSlots(java.time.LocalDate date) {
        List<String> allSlots = java.util.Arrays.asList(
            "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00" // 9am - 4pm starts (1hr blocks)
        );
        
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(23, 59, 59);
        
        List<Appointment> booked = repo.findByScheduledDateBetweenOrderByScheduledDateAsc(startOfDay, endOfDay);
        
        List<String> available = new java.util.ArrayList<>(allSlots);
        for (Appointment a : booked) {
            if (!"Cancelled".equals(a.getStatus())) {
                String timeStr = String.format("%02d:00", a.getScheduledDate().getHour());
                available.remove(timeStr);
            }
        }
        return available;
    }

    @org.springframework.scheduling.annotation.Scheduled(cron = "0 0 8 * * ?") // 8 AM every day
    public void sendDailyReminders() {
        triggerReminders();
    }

    public void triggerReminders() {
        LocalDateTime tomorrowStart = java.time.LocalDate.now().plusDays(1).atStartOfDay();
        LocalDateTime tomorrowEnd = tomorrowStart.plusHours(23).plusMinutes(59);

        List<Appointment> tomorrowAppts = repo.findByScheduledDateBetweenOrderByScheduledDateAsc(tomorrowStart, tomorrowEnd);
        for (Appointment a : tomorrowAppts) {
            if ("Scheduled".equals(a.getStatus())) {
                String msg = "Reminder: You have an upcoming " + a.getType() + " Appointment tomorrow at " 
                           + a.getScheduledDate().toLocalTime().toString() + ". Location: " + a.getLocation();
                createNotification(msg, "APPOINTMENT", a.getClientEmail());
                emailService.notifyClient(a.getClientEmail(), "Appointment Reminder", msg);
            }
        }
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
