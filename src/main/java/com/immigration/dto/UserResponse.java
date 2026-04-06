package com.immigration.dto;

public class UserResponse {
    public Long id;
    public String name;
    public String email;
    public String role;
    public String visaStage;
    public Long visaId;

    public UserResponse(Long id, String name, String email, String role) {
        this(id, name, email, role, null, null);
    }

    public UserResponse(Long id, String name, String email, String role, String visaStage, Long visaId) {
        this.id = id; this.name = name; this.email = email; this.role = role;
        this.visaStage = visaStage;
        this.visaId = visaId;
    }
}
