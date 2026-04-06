package com.immigration.service;

import com.immigration.entity.Eligibility;
import com.immigration.repository.EligibilityRepository;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class EligibilityService {

    private final EligibilityRepository repo;

    public EligibilityService(EligibilityRepository repo) {
        this.repo = repo;
    }

    public Map<String, Object> checkAndSave(String clientEmail, String country, String visaType, int age, double ielts, int experience, String education, Integer salary, Boolean hasJobOffer) {

        Map<String, Integer> breakdown = new LinkedHashMap<>();
        int totalScore = 0;
        int passScore = 0;
        String programName = "";
        String result;

        boolean jobOffer = hasJobOffer != null && hasJobOffer;
        int annualSalary = salary != null ? salary : 0;

        switch (country) {
            case "Canada" -> {
                programName = "Express Entry — Comprehensive Ranking System (CRS)";
                passScore = 460;

                // Age Points (max 110)
                int agePoints;
                if (age >= 20 && age <= 29) agePoints = 110;
                else if (age >= 30 && age <= 34) agePoints = 100;
                else if (age == 35) agePoints = 95;
                else if (age >= 36 && age <= 39) agePoints = 70;
                else if (age >= 40 && age <= 44) agePoints = 50;
                else agePoints = 0;
                breakdown.put("Age", agePoints);

                // Education (max 150)
                int eduPoints = switch (education) {
                    case "PhD" -> 150;
                    case "Master" -> 135;
                    case "Bachelor" -> 120;
                    case "Diploma" -> 90;
                    default -> 30;
                };
                breakdown.put("Education", eduPoints);

                // Language / IELTS (max 136)
                int langPoints;
                if (ielts >= 8.0) langPoints = 136;
                else if (ielts >= 7.0) langPoints = 110;
                else if (ielts >= 6.5) langPoints = 92;
                else if (ielts >= 6.0) langPoints = 68;
                else langPoints = 0;
                breakdown.put("Language (CLB)", langPoints);

                // Work Experience (max 80)
                int expPoints;
                if (experience >= 6) expPoints = 80;
                else if (experience >= 4) expPoints = 64;
                else if (experience >= 2) expPoints = 53;
                else if (experience >= 1) expPoints = 40;
                else expPoints = 0;
                breakdown.put("Work Experience", expPoints);

                // Job Offer (CRS adds 50 or 200 points)
                int jobOfferPoints = jobOffer ? 50 : 0;
                if (jobOffer) breakdown.put("Valid Job Offer", jobOfferPoints);

                totalScore = agePoints + eduPoints + langPoints + expPoints + jobOfferPoints;
                result = totalScore >= passScore ? "Eligible" : "Not Eligible";
            }

            case "Australia" -> {
                programName = "General Skilled Migration (189/190)";
                passScore = 65;

                int agePoints;
                if (age >= 25 && age <= 32) agePoints = 30;
                else if (age >= 33 && age <= 39) agePoints = 25;
                else if (age >= 40 && age <= 44) agePoints = 15;
                else if (age >= 18 && age <= 24) agePoints = 25;
                else agePoints = 0;
                breakdown.put("Age", agePoints);

                int eduPoints = switch (education) {
                    case "PhD" -> 20;
                    case "Master", "Bachelor" -> 15;
                    case "Diploma" -> 10;
                    default -> 0;
                };
                breakdown.put("Education", eduPoints);

                int langPoints;
                if (ielts >= 8.0) langPoints = 20;
                else if (ielts >= 7.0) langPoints = 10;
                else langPoints = 0;
                breakdown.put("English", langPoints);

                int expPoints;
                if (experience >= 8) expPoints = 20;
                else if (experience >= 5) expPoints = 15;
                else if (experience >= 3) expPoints = 10;
                else expPoints = 0;
                breakdown.put("Employment", expPoints);

                int jobPoints = jobOffer ? 5 : 0;
                if (jobOffer) breakdown.put("State Nomination/Offer", jobPoints);

                totalScore = agePoints + eduPoints + langPoints + expPoints + jobPoints;
                result = totalScore >= passScore ? "Eligible" : "Not Eligible";
            }

            case "Germany" -> {
                programName = "EU Blue Card / Skilled Worker";
                passScore = 50; // Metric internal score

                int salaryPoints = (annualSalary >= 45000) ? 40 : (annualSalary >= 38000 ? 20 : 0);
                breakdown.put("Salary Alignment", salaryPoints);

                int eduPoints = (education.equals("PhD") || education.equals("Master") || education.equals("Bachelor")) ? 30 : 10;
                breakdown.put("Recognized Degree", eduPoints);

                int langPoints = (ielts >= 6.0) ? 20 : 0;
                breakdown.put("German/English Level", langPoints);

                totalScore = salaryPoints + eduPoints + langPoints;
                result = (annualSalary >= 43800 || (jobOffer && annualSalary >= 39682)) ? "Eligible" : "Not Eligible";
            }

            case "Japan" -> {
                programName = "Highly Skilled Professional (HSP) Point System";
                passScore = 70;

                int eduPoints = education.equals("PhD") ? 30 : (education.equals("Master") ? 20 : (education.equals("Bachelor") ? 10 : 0));
                breakdown.put("Academic Background", eduPoints);

                int expPoints = (experience >= 10) ? 20 : (experience >= 7 ? 15 : (experience >= 5 ? 10 : (experience >= 3 ? 5 : 0)));
                breakdown.put("Professional Career", expPoints);

                int agePoints = (age <= 29) ? 15 : (age <= 34 ? 10 : (age <= 39 ? 5 : 0));
                breakdown.put("Age Factor", agePoints);

                int salaryPoints = (annualSalary >= 100000) ? 40 : (annualSalary >= 80000 ? 30 : (annualSalary >= 60000 ? 20 : 0));
                breakdown.put("Annual Salary Points", salaryPoints);

                totalScore = eduPoints + expPoints + agePoints + salaryPoints;
                result = totalScore >= passScore ? "Eligible" : "Not Eligible";
            }

            case "Singapore" -> {
                programName = "COMPASS Framework (Employment Pass)";
                passScore = 40;

                int salaryPoints = (annualSalary >= 120000) ? 20 : (annualSalary >= 84000 ? 10 : 0);
                breakdown.put("Salary Benchmarking", salaryPoints);

                int eduPoints = (education.equals("PhD") || education.equals("Master")) ? 20 : (education.equals("Bachelor") ? 10 : 0);
                breakdown.put("Qualifications", eduPoints);

                int firmPoints = 10; // Assuming standard firm diversity for simulation
                breakdown.put("Firm Diversity (Assumed)", firmPoints);

                totalScore = salaryPoints + eduPoints + firmPoints;
                result = totalScore >= passScore ? "Eligible" : "Not Eligible";
            }

            default -> {
                programName = "General Immigration Assessment";
                passScore = 67;

                int agePoints = (age <= 35) ? 12 : (age <= 45 ? 8 : 0);
                breakdown.put("Age Points", agePoints);

                int langPoints = (ielts >= 6.5) ? 24 : (ielts >= 6.0 ? 16 : 0);
                breakdown.put("Language Points", langPoints);

                int expPoints = Math.min(experience * 3, 15);
                breakdown.put("Experience Points", expPoints);

                int eduPoints = education.equals("PhD") ? 25 : (education.equals("Master") ? 23 : (education.equals("Bachelor") ? 21 : 15));
                breakdown.put("Education Points", eduPoints);

                int jobPoints = jobOffer ? 10 : 0;
                if(jobOffer) breakdown.put("Arranged Employment", jobPoints);

                totalScore = agePoints + langPoints + expPoints + eduPoints + jobPoints;
                result = totalScore >= passScore ? "Eligible" : "Not Eligible";
            }
        }

        // Save to database
        Eligibility e = new Eligibility();
        e.setCountry(country);
        e.setVisaType(visaType);
        e.setAge(age);
        e.setIelts(ielts);
        e.setExperience(experience);
        e.setEducation(education);
        e.setSalary(annualSalary);
        e.setHasJobOffer(jobOffer);
        e.setScore(totalScore);
        e.setResult(result);
        e.setClientEmail(clientEmail);
        repo.save(e);

        // Build response
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("result", result);
        response.put("score", totalScore);
        response.put("passScore", passScore);
        response.put("programName", programName);
        response.put("country", country);
        response.put("breakdown", breakdown);

        return response;
    }

    public java.util.Optional<Eligibility> getLatestByEmail(String email) {
        return repo.findFirstByClientEmailOrderByIdDesc(email);
    }
}
