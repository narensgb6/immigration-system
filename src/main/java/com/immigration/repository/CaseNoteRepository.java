package com.immigration.repository;

import com.immigration.entity.CaseNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CaseNoteRepository extends JpaRepository<CaseNote, Long> {

    List<CaseNote> findByVisaCaseIdOrderByCreatedAtDesc(Long visaCaseId);
}
