package com.travelease.repository;

import com.travelease.model.TravelDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TravelDocumentRepository extends JpaRepository<TravelDocument, String> {
    List<TravelDocument> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<TravelDocument> findByIdAndUserId(String id, String userId);
}

