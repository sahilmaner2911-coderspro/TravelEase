package com.travelease.repository;

import com.travelease.model.SavedTraveller;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SavedTravellerRepository extends JpaRepository<SavedTraveller, String> {
    List<SavedTraveller> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<SavedTraveller> findByIdAndUserId(String id, String userId);
}

