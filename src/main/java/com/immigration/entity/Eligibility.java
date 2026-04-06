package com.immigration.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Eligibility {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String country;
    private String visaType;
    private int age;
    private double ielts;
    private int experience;
    private String education;
    private int score;
    private Integer salary;
    private Boolean hasJobOffer;

    private String result; // Eligible / Not Eligible
    private String clientEmail;

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getVisaType() { return visaType; }
    public void setVisaType(String visaType) { this.visaType = visaType; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public double getIelts() { return ielts; }
    public void setIelts(double ielts) { this.ielts = ielts; }

    public int getExperience() { return experience; }
    public void setExperience(int experience) { this.experience = experience; }

    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public String getResult() { return result; }
    public void setResult(String result) { this.result = result; }

    public String getClientEmail() { return clientEmail; }
    public void setClientEmail(String clientEmail) { this.clientEmail = clientEmail; }

    public Integer getSalary() { return salary; }
    public void setSalary(Integer salary) { this.salary = salary; }

    public Boolean getHasJobOffer() { return hasJobOffer; }
    public void setHasJobOffer(Boolean hasJobOffer) { this.hasJobOffer = hasJobOffer; }
}
