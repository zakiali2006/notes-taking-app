package com.notesapp.repository;

import com.notesapp.model.Note;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface NoteRepository extends MongoRepository<Note, String> {
    List<Note> findByUserIdOrderByUpdatedAtDesc(String userId);
    List<Note> findByUserIdAndCategoryIdOrderByUpdatedAtDesc(String userId, String categoryId);
    Optional<Note> findByIdAndUserId(String id, String userId);
    void deleteByUserIdAndCategoryId(String userId, String categoryId);
}
