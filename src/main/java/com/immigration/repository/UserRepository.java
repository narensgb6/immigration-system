package com.immigration.repository;

import com.immigration.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    long countByRole(String role);
    Optional<User> findByEmail(String email);
    List<User> findByRole(String role);
    List<User> findTop5ByOrderByIdDesc();
}
