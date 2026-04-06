package com.immigration.controller;

import com.immigration.entity.Notification;
import com.immigration.repository.NotificationRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository repo;

    public NotificationController(NotificationRepository repo) {
        this.repo = repo;
    }

    @GetMapping("/active")
    public List<Notification> getActive(@RequestParam(required = false) String email) {
        if (email != null && !email.isBlank()) {
            return repo.findByClientEmailAndIsReadFalseOrderByCreatedAtDesc(email);
        }
        return repo.findByIsReadFalseOrderByCreatedAtDesc();
    }

    @GetMapping("/all")
    public List<Notification> getAll(@RequestParam(required = false) String email) {
        // Simple findAll for now, but could filter here too
        return repo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/mark-read/{id}")
    public void markRead(@PathVariable Long id) {
        repo.findById(id).ifPresent(n -> {
            n.setRead(true);
            repo.save(n);
        });
    }

    @PostMapping("/send")
    public Notification send(@RequestBody Notification notification) {
        if (notification.getCreatedAt() == null) {
            notification.setCreatedAt(java.time.LocalDateTime.now());
        }
        return repo.save(notification);
    }

    @PostMapping("/clear-all")
    public void clearAll() {
        repo.deleteAll();
    }
}
