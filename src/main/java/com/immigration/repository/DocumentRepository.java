package com.immigration.repository;

import com.immigration.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    long countByStatus(String status);
}
