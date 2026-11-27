package com.notesapp.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "categories")
public class Category {

    @Id
    private String id;

    @Indexed
    private String userId;

    private String name;

    private String color = "#6B4EFF";

    private Instant createdAt = Instant.now();

    public Category() {}

    public Category(String userId, String name, String color) {
        this.userId = userId;
        this.name = name;
        this.color = (color != null && !color.isBlank()) ? color : "#6B4EFF";
        this.createdAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
