package com.immigration.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.immigration.entity.Client;

public interface ClientRepository extends JpaRepository<Client, Long> {
    java.util.Optional<Client> findByUserEmail(String email);
    java.util.Optional<Client> findByUser(com.immigration.entity.User user);
}
