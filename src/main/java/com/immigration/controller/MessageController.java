package com.immigration.controller;

import com.immigration.entity.Message;
import com.immigration.repository.MessageRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageRepository repo;

    public MessageController(MessageRepository repo) {
        this.repo = repo;
    }

    /**
     * Send a message from one user to another.
     * Body: { "senderEmail": "...", "receiverEmail": "...", "body": "..." }
     */
    @PostMapping("/send")
    public ResponseEntity<Message> send(@RequestBody Map<String, String> payload) {
        Message m = new Message();
        m.setSenderEmail(payload.get("senderEmail"));
        m.setReceiverEmail(payload.get("receiverEmail"));
        m.setBody(payload.get("body"));
        return ResponseEntity.ok(repo.save(m));
    }

    /**
     * Get full conversation thread between two emails.
     */
    @GetMapping("/thread")
    public List<Message> thread(
            @RequestParam("email1") String email1,
            @RequestParam("email2") String email2) {
        return repo.findBySenderEmailAndReceiverEmailOrReceiverEmailAndSenderEmailOrderBySentAtAsc(
                email1, email2, email1, email2);
    }

    /**
     * Get unread messages for a specific receiver.
     */
    @GetMapping("/unread")
    public List<Message> unread(@RequestParam("email") String email) {
        return repo.findByReceiverEmailAndIsReadFalse(email);
    }

    /**
     * Mark a message as read.
     */
    @PostMapping("/mark-read/{id}")
    public ResponseEntity<Void> markRead(@PathVariable("id") Long id) {
        repo.findById(id).ifPresent(m -> {
            m.setRead(true);
            repo.save(m);
        });
        return ResponseEntity.ok().build();
    }

    /**
     * Get all messages (admin view).
     */
    @GetMapping("/all")
    public List<Message> all() {
        return repo.findAll();
    }
}
