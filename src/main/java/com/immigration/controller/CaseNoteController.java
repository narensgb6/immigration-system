package com.immigration.controller;

import com.immigration.entity.CaseNote;
import com.immigration.repository.CaseNoteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/case-notes")
public class CaseNoteController {

    private final CaseNoteRepository repo;

    public CaseNoteController(CaseNoteRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public ResponseEntity<CaseNote> create(@RequestBody CaseNote note) {
        return ResponseEntity.ok(repo.save(note));
    }

    @GetMapping("/by-case/{visaCaseId}")
    public List<CaseNote> getByVisaCase(@PathVariable Long visaCaseId) {
        return repo.findByVisaCaseIdOrderByCreatedAtDesc(visaCaseId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
