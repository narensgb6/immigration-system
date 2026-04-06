package com.immigration.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "visa_policies")
public class VisaPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String country;

    @Column(nullable = false)
    private String visaType;

    @Column(length = 1000)
    private String description;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Column
    private Double fees;

    @Column
    private String processingTimeInfo;

    @Column(updatable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getVisaType() { return visaType; }
    public void setVisaType(String visaType) { this.visaType = visaType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getRequirements() { return requirements; }
    public void setRequirements(String requirements) { this.requirements = requirements; }

    public Double getFees() { return fees; }
    public void setFees(Double fees) { this.fees = fees; }

    public String getProcessingTimeInfo() { return processingTimeInfo; }
    public void setProcessingTimeInfo(String processingTimeInfo) { this.processingTimeInfo = processingTimeInfo; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
