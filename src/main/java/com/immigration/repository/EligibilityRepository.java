package com.immigration.repository;

import com.immigration.entity.Eligibility;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EligibilityRepository extends JpaRepository<Eligibility, Long> {

    long countByResult(String result);
    java.util.Optional<Eligibility> findFirstByClientEmailOrderByIdDesc(String clientEmail);
}
