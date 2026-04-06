package com.immigration.dto;

public class DocumentResponse {
    public Long id;
    public String documentType;
    public String status;
    public Long clientId;
    public String clientName;
    public String clientEmail;
    public Integer aiScore;
    public String aiStatus;

    public DocumentResponse(Long id, String documentType, String status, Long clientId, String clientName, String clientEmail, Integer aiScore, String aiStatus) {
        this.id = id;
        this.documentType = documentType;
        this.status = status;
        this.clientId = clientId;
        this.clientName = clientName;
        this.clientEmail = clientEmail;
        this.aiScore = aiScore;
        this.aiStatus = aiStatus;
    }
}
