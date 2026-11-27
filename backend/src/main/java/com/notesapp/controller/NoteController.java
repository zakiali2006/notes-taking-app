package com.notesapp.controller;

import com.notesapp.dto.NoteRequest;
import com.notesapp.model.Note;
import com.notesapp.repository.CategoryRepository;
import com.notesapp.repository.NoteRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteRepository noteRepo;
    private final CategoryRepository categoryRepo;

    public NoteController(NoteRepository noteRepo, CategoryRepository categoryRepo) {
        this.noteRepo = noteRepo;
        this.categoryRepo = categoryRepo;
    }

    @GetMapping
    public List<Note> listNotes(
            Authentication auth,
            @RequestParam(required = false) String categoryId
    ) {
        String userId = auth.getName();
        if (categoryId != null && !categoryId.isBlank()) {
            return noteRepo.findByUserIdAndCategoryIdOrderByUpdatedAtDesc(userId, categoryId);
        }
        return noteRepo.findByUserIdOrderByUpdatedAtDesc(userId);
    }

    @PostMapping
    public ResponseEntity<?> createNote(
            Authentication auth,
            @Valid @RequestBody NoteRequest req
    ) {
        String userId = auth.getName();
        boolean ownsCategory = categoryRepo.findByIdAndUserId(req.getCategoryId(), userId).isPresent();
        if (!ownsCategory) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Selected category was not found"));
        }

        String bodyText = req.getContent() != null ? req.getContent() : "";
        Note saved = noteRepo.save(new Note(userId, req.getCategoryId(), req.getTitle().trim(), bodyText));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNote(
            @PathVariable String id,
            Authentication auth,
            @Valid @RequestBody NoteRequest req
    ) {
        String userId = auth.getName();
        Note note = noteRepo.findByIdAndUserId(id, userId).orElse(null);
        if (note == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Note not found"));
        }

        boolean ownsCategory = categoryRepo.findByIdAndUserId(req.getCategoryId(), userId).isPresent();
        if (!ownsCategory) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Selected category was not found"));
        }

        note.setTitle(req.getTitle().trim());
        note.setContent(req.getContent() != null ? req.getContent() : "");
        note.setCategoryId(req.getCategoryId());
        note.setUpdatedAt(Instant.now());

        return ResponseEntity.ok(noteRepo.save(note));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNote(@PathVariable String id, Authentication auth) {
        String userId = auth.getName();
        Note note = noteRepo.findByIdAndUserId(id, userId).orElse(null);
        if (note == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Note not found"));
        }

        noteRepo.delete(note);
        return ResponseEntity.noContent().build();
    }
}
