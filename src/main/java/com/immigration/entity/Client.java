package com.immigration.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import lombok.Data;

@Entity
@Data
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int age;
    private String education;
    private int experience;
    private double ieltsScore;

    @OneToOne
    @jakarta.persistence.JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;
}
