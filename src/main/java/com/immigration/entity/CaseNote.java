package com.immigration.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "case_notes")
public class CaseNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long visaCaseId;

    @Column(nullable = false)
    private String authorEmail;

    private String authorName;

    @Column(nullable = false, length = 2000)
    private String content;

    @Column(nullable = false)
    private String noteType; // General, Urgent, Follow-up

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
        if (noteType == null) noteType = "General";
    }

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getVisaCaseId() { return visaCaseId; }
    public void setVisaCaseId(Long visaCaseId) { this.visaCaseId = visaCaseId; }

    public String getAuthorEmail() { return authorEmail; }
    public void setAuthorEmail(String authorEmail) { this.authorEmail = authorEmail; }

    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getNoteType() { return noteType; }
    public void setNoteType(String noteType) { this.noteType = noteType; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
