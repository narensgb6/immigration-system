package com.immigration.repository;

import com.immigration.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByIsReadFalseOrderByCreatedAtDesc();
    List<Notification> findByClientEmailAndIsReadFalseOrderByCreatedAtDesc(String email);
    List<Notification> findAllByOrderByCreatedAtDesc();
}
