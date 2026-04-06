package com.immigration.repository;

import com.immigration.entity.VisaPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VisaPolicyRepository extends JpaRepository<VisaPolicy, Long> {
    List<VisaPolicy> findByCountryIgnoreCase(String country);
}
