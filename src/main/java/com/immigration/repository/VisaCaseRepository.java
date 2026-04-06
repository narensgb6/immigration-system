package com.immigration.repository;

import com.immigration.entity.VisaCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface VisaCaseRepository extends JpaRepository<VisaCase, Long> {
    Optional<VisaCase> findByClientEmail(String clientEmail);
    Optional<VisaCase> findByClientEmailIgnoreCase(String clientEmail);

    @Query("SELECT v.stage, COUNT(v) FROM VisaCase v GROUP BY v.stage")
    List<Object[]> stageCounts();

    @Query("SELECT v.country, COUNT(v) FROM VisaCase v GROUP BY v.country ORDER BY COUNT(v) DESC")
    List<Object[]> countByCountry();

    @Query(value = "SELECT DATE_FORMAT(updated_at, '%Y-%m') AS month, COUNT(*) FROM visa_case GROUP BY month ORDER BY month DESC LIMIT 12", nativeQuery = true)
    List<Object[]> monthlyTrend();
}
