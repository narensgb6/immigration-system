package com.immigration.dto;

import java.time.LocalDateTime;

public class VisaHistoryResponse {
    public Long id;
    public String stage;
    public LocalDateTime changedAt;

    public VisaHistoryResponse(Long id, String stage, LocalDateTime changedAt) {
        this.id = id;
        this.stage = stage;
        this.changedAt = changedAt;
    }
}
