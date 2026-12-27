package com.travelease.repository;

import com.travelease.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<WishlistItem, String> {
    List<WishlistItem> findByUserIdOrderBySavedAtDesc(String userId);
    Optional<WishlistItem> findByIdAndUserId(String id, String userId);
}

