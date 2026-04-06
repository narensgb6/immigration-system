package com.immigration.repository;

import com.immigration.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findFirstByClientEmailOrderByCreatedAtDesc(String clientEmail);
}
