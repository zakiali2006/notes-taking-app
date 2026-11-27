package com.notesapp.controller;

import com.notesapp.dto.CategoryRequest;
import com.notesapp.model.Category;
import com.notesapp.repository.CategoryRepository;
import com.notesapp.repository.NoteRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryRepository categoryRepo;
    private final NoteRepository noteRepo;

    public CategoryController(CategoryRepository categoryRepo, NoteRepository noteRepo) {
        this.categoryRepo = categoryRepo;
        this.noteRepo = noteRepo;
    }

    @GetMapping
    public List<Category> listCategories(Authentication auth) {
        String userId = auth.getName();
        return categoryRepo.findByUserIdOrderByCreatedAtAsc(userId);
    }

    @PostMapping
    public ResponseEntity<Category> createCategory(
            Authentication auth,
            @Valid @RequestBody CategoryRequest req
    ) {
        String userId = auth.getName();
        Category saved = categoryRepo.save(new Category(userId, req.getName().trim(), req.getColor()));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable String id, Authentication auth) {
        String userId = auth.getName();
        Category existing = categoryRepo.findByIdAndUserId(id, userId).orElse(null);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Category not found"));
        }

        noteRepo.deleteByUserIdAndCategoryId(userId, id);
        categoryRepo.delete(existing);
        return ResponseEntity.noContent().build();
    }
}
