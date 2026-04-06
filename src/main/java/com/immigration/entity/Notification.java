package com.immigration.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String message;
    private String type; // e.g., "VISA", "DOC", "ALERT"
    private String clientEmail; // Link notification to a specific client
    private boolean isRead = false;
    private LocalDateTime createdAt = LocalDateTime.now();
    
    // For specific users, we could add a user_id here. 
    // For now, these are global system alerts for the EXECUTIVE.
}
