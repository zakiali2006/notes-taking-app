package com.notesapp.repository;

import com.notesapp.model.Category;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends MongoRepository<Category, String> {
    List<Category> findByUserIdOrderByCreatedAtAsc(String userId);
    Optional<Category> findByIdAndUserId(String id, String userId);
}
