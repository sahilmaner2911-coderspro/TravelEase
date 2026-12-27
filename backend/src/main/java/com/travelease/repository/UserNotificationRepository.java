package com.travelease.repository;

import com.travelease.model.UserNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserNotificationRepository extends JpaRepository<UserNotification, String> {
    List<UserNotification> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<UserNotification> findByIdAndUserId(String id, String userId);
}

