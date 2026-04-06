package com.immigration.service;

import com.immigration.dto.DocumentResponse;
import com.immigration.entity.Client;
import com.immigration.entity.Document;
import com.immigration.entity.Notification;
import com.immigration.entity.User;
import com.immigration.repository.ClientRepository;
import com.immigration.repository.DocumentRepository;
import com.immigration.repository.NotificationRepository;
import com.immigration.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final ClientRepository clientRepository;
    private final NotificationRepository notifRepo;
    private final UserRepository userRepo;

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    public DocumentService(DocumentRepository documentRepository,
                           ClientRepository clientRepository,
                           NotificationRepository notifRepo,
                           UserRepository userRepo) {
        this.documentRepository = documentRepository;
        this.clientRepository = clientRepository;
        this.notifRepo = notifRepo;
        this.userRepo = userRepo;
    }

    public Document upload(String clientIdStr, String documentType, MultipartFile file) throws Exception {
        Client client;
        if (clientIdStr.contains("@")) {
            Map<String, Object> map = getOrCreateClientByEmail(clientIdStr);
            if (map.isEmpty()) {
                throw new RuntimeException("Could not provision client for email: " + clientIdStr);
            }
            Long cid = Long.parseLong(map.get("id").toString());
            client = clientRepository.findById(cid)
                    .orElseThrow(() -> new RuntimeException("Client ID " + cid + " not found after provisioning."));
        } else {
            try {
                Long id = Long.parseLong(clientIdStr);
                client = clientRepository.findById(id)
                        .orElseThrow(() -> new RuntimeException("Client ID " + id + " not found."));
            } catch (NumberFormatException e) {
                throw new RuntimeException("Invalid Client ID or Email: " + clientIdStr);
            }
        }

        // Real-World Workflow: Document collation happens before final processing fee payment.
        // Payment validation will happen at final submission stage instead of upload.
        /*
        if (client.getUser() != null) {
            String email = client.getUser().getEmail();
            boolean hasPaid = paymentRepository.findFirstByClientEmailOrderByCreatedAtDesc(email)
                    .map(p -> "SETTLED".equalsIgnoreCase(p.getStatus()))
                    .orElse(false);
            
            if (!hasPaid) {
                throw new RuntimeException("Payment required before document upload. Please settle your processing fee.");
            }
        }
        */

        Path uploadPath = Paths.get(uploadDir.trim()).toAbsolutePath();
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null) originalName = "unknown_" + System.currentTimeMillis();
        String safeName = System.currentTimeMillis() + "_" + originalName.replaceAll("[^a-zA-Z0-9.-]", "_");
        Path path = uploadPath.resolve(safeName);
        Files.write(path, file.getBytes());

        Document doc = new Document();
        doc.setClient(client);
        doc.setDocumentType(documentType);
        doc.setFilePath(path.toString());
        doc.setStatus("Pending");

        Document saved = documentRepository.save(doc);

        return saved;
    }

    public List<DocumentResponse> findAll() {
        return documentRepository.findAll().stream().map(this::mapToResponse).toList();
    }

    public List<DocumentResponse> findByClientEmail(String email) {
        return clientRepository.findByUserEmail(email)
                .map(client -> documentRepository.findAll().stream()
                        .filter(doc -> doc.getClient() != null && doc.getClient().getId().equals(client.getId()))
                        .map(this::mapToResponse)
                        .toList())
                .orElse(Collections.emptyList());
    }

    @org.springframework.transaction.annotation.Transactional
    public Map<String, Object> getOrCreateClientByEmail(String email) {
        try {
            if (email == null || email.trim().isEmpty()) return Collections.emptyMap();
            
            // Use case-insensitive lookup
            User user = userRepo.findByEmail(email).orElseGet(() -> 
                userRepo.findByEmail(email.toLowerCase()).orElseGet(() ->
                    userRepo.findByEmail(email.toUpperCase()).orElse(null)
                )
            );

            if (user == null) {
                return Collections.emptyMap();
            }

            Client client = clientRepository.findByUser(user).orElseGet(() -> {
                Client newClient = new Client();
                newClient.setUser(user);
                newClient.setAge(25); 
                newClient.setExperience(2);
                newClient.setEducation("Bachelor");
                try {
                    return clientRepository.save(newClient);
                } catch (Exception e) {
                    throw new RuntimeException("Failed to save client: " + e.getMessage(), e);
                }
            });

            if (client == null) return Collections.emptyMap();

            Map<String, Object> map = new HashMap<>();
            map.put("id", client.getId());
            map.put("name", user.getName());
            map.put("email", user.getEmail());
            return map;
        } catch (RuntimeException re) {
            throw re;
        } catch (Exception e) {
            return Collections.emptyMap(); // Fail-safe
        }
    }

    public List<Map<String, Object>> getAllClients() {
        return userRepo.findByRole("CLIENT").stream()
                .map(user -> getOrCreateClientByEmail(user.getEmail()))
                .filter(m -> !m.isEmpty()) // Filter out failures
                .toList();
    }

    public Document approve(Long id) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found: " + id));
        doc.setStatus("Approved");
        documentRepository.save(doc);

        String email = "system";
        if (doc.getClient() != null && doc.getClient().getUser() != null) {
            email = doc.getClient().getUser().getEmail();
        }
        // NOTE: Visa stage advancement (to Documents Verified) is intentional admin action
        // and must be triggered explicitly via visa.html, NOT automatically here.
        createNotification("Document Approved: " + doc.getDocumentType(), "DOC", email);
        return doc;
    }

    public Document reject(Long id) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found: " + id));
        doc.setStatus("Rejected");
        documentRepository.save(doc);

        String email = "system";
        if (doc.getClient() != null && doc.getClient().getUser() != null) {
            email = doc.getClient().getUser().getEmail();
        }
        createNotification("Document REJECTED: " + doc.getDocumentType(), "ALERT", email);
        return doc;
    }

    public Document updateAiScan(Long id, Integer score) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found: " + id));
        doc.setAiScore(score);
        doc.setAiStatus("Analyzed");
        documentRepository.save(doc);

        createNotification("AI Scan Complete: " + doc.getDocumentType() + " scored " + score + "%",
                "AI", doc.getClient().getUser().getEmail());
        return doc;
    }


    private DocumentResponse mapToResponse(Document doc) {
        String name = "Unknown";
        String email = "Unknown";
        Long clientId = null;

        if (doc.getClient() != null) {
            clientId = doc.getClient().getId();
            if (doc.getClient().getUser() != null) {
                name = doc.getClient().getUser().getName();
                email = doc.getClient().getUser().getEmail();
            }
        }

        if (name == null || name.isEmpty() || name.equals("Unknown")) {
            name = (email != null && !email.equals("Unknown")) ? email : "Client #" + clientId;
        }

        return new DocumentResponse(
                doc.getId(), doc.getDocumentType(), doc.getStatus(),
                clientId, name, email, doc.getAiScore(), doc.getAiStatus()
        );
    }

    private void createNotification(String message, String type, String clientEmail) {
        try {
            Notification n = new Notification();
            n.setMessage(message);
            n.setType(type);
            n.setClientEmail(clientEmail);
            notifRepo.save(n);
        } catch (Exception e) {
            System.err.println("Notification save failed: " + e.getMessage());
        }
    }
}
