package com.immigration.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromAddress;

    @Value("${app.admin.email:#{null}}")
    private String adminEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Send an email to one or more recipients.
     */
    public void send(String subject, String body, String... to) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromAddress);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
        } catch (Exception e) {
            System.err.println("Email send failed: " + e.getMessage());
        }
    }

    /**
     * Send a notification to configured admin email(s).
     */
    public void notifyAdmin(String subject, String body) {
        String adminTo = (adminEmail != null && !adminEmail.isBlank())
                ? adminEmail : fromAddress;
        send(subject, body, adminTo, fromAddress);
    }

    /**
     * Send a notification to a client.
     */
    public void notifyClient(String clientEmail, String subject, String body) {
        send(subject, body, clientEmail);
    }
}
