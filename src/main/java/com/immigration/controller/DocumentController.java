package com.immigration.controller;

import com.immigration.dto.DocumentResponse;
import com.immigration.entity.Document;
import com.immigration.service.DocumentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> upload(
            @RequestParam("clientId") String clientId,
            @RequestParam("documentType") String documentType,
            @RequestParam("file") MultipartFile file) {
        try {
            Document saved = documentService.upload(clientId, documentType, file);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error saving file: " + e.getMessage());
        }
    }

    @GetMapping("/all")
    public List<DocumentResponse> all() {
        return documentService.findAll();
    }

    @GetMapping("/my")
    public List<DocumentResponse> myDocuments(@RequestParam("email") String email) {
        return documentService.findByClientEmail(email);
    }

    @GetMapping("/clients")
    public List<Map<String, Object>> allClients() {
        return documentService.getAllClients();
    }

    @GetMapping("/client-by-email")
    public ResponseEntity<Map<String, Object>> getClientByEmail(@RequestParam("email") String email) {
        return ResponseEntity.ok(documentService.getOrCreateClientByEmail(email));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable("id") Long id) {
        return ResponseEntity.ok(documentService.approve(id));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable("id") Long id) {
        return ResponseEntity.ok(documentService.reject(id));
    }

    @PostMapping("/{id}/ai-update")
    public ResponseEntity<?> updateAiScan(@PathVariable("id") Long id, @RequestParam("score") Integer score) {
        return ResponseEntity.ok(documentService.updateAiScan(id, score));
    }
}
