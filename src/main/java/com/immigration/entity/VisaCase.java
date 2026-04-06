package com.immigration.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import java.time.LocalDateTime;

@Entity
public class VisaCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @jakarta.persistence.Transient
    private String actorEmail; // To capture who is performing the update

    private String clientEmail;
    private String country;
    private String visaType;
    private String stage; // Applied, Documents Verified, Approved, Rejected...
    private String biometricDate;
    private String biometricLocation;

    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touchTime() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getActorEmail() { return actorEmail; }
    public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }

    public String getClientEmail() { return clientEmail; }
    public void setClientEmail(String clientEmail) { this.clientEmail = clientEmail; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getVisaType() { return visaType; }
    public void setVisaType(String visaType) { this.visaType = visaType; }

    public String getStage() { return stage; }
    public void setStage(String stage) { this.stage = stage; }

    public String getBiometricDate() { return biometricDate; }
    public void setBiometricDate(String biometricDate) { this.biometricDate = biometricDate; }

    public String getBiometricLocation() { return biometricLocation; }
    public void setBiometricLocation(String biometricLocation) { this.biometricLocation = biometricLocation; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
