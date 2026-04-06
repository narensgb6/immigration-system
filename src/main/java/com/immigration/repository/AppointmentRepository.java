package com.immigration.repository;

import com.immigration.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByClientEmailOrderByScheduledDateDesc(String clientEmail);

    List<Appointment> findByVisaCaseId(Long visaCaseId);

    List<Appointment> findByStatus(String status);

    List<Appointment> findByScheduledDateBetweenOrderByScheduledDateAsc(LocalDateTime start, LocalDateTime end);

    @Query("SELECT a.status, COUNT(a) FROM Appointment a GROUP BY a.status")
    List<Object[]> countByStatusGrouped();

    @Query("SELECT a.type, COUNT(a) FROM Appointment a GROUP BY a.type")
    List<Object[]> countByTypeGrouped();

    long countByStatus(String status);
}
