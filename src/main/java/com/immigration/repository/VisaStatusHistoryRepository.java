package com.immigration.repository;

import com.immigration.entity.VisaStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VisaStatusHistoryRepository extends JpaRepository<VisaStatusHistory, Long> {
    List<VisaStatusHistory> findByVisaCaseIdOrderByChangedAtDesc(Long visaCaseId);
}
