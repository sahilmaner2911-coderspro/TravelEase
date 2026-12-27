package com.travelease.controller;

import com.travelease.model.*;
import com.travelease.repository.*;
import com.travelease.service.MyraAiService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * User-scoped Profile Dashboard REST API.
 * Note: Replace the X-User-Id header check with Spring Security's authenticated Principal
 * once JWT verification filter is enabled in production.
 */
@RestController
@RequestMapping("/api/v1/profile/{userId}")
public class ProfileController {

    private final UserProfileRepository profileRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final SavedTravellerRepository travellerRepository;
    private final TravelDocumentRepository documentRepository;
    private final UserNotificationRepository notificationRepository;
    private final SupportTicketRepository supportRepository;
    private final BookingRepository bookingRepository;
    private final WishlistRepository wishlistRepository;
    private final MyraAiService myraAiService;

    public ProfileController(
            UserProfileRepository profileRepository,
            UserPreferenceRepository preferenceRepository,
            SavedTravellerRepository travellerRepository,
            TravelDocumentRepository documentRepository,
            UserNotificationRepository notificationRepository,
            SupportTicketRepository supportRepository,
            BookingRepository bookingRepository,
            WishlistRepository wishlistRepository,
            MyraAiService myraAiService
    ) {
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.travellerRepository = travellerRepository;
        this.documentRepository = documentRepository;
        this.notificationRepository = notificationRepository;
        this.supportRepository = supportRepository;
        this.bookingRepository = bookingRepository;
        this.wishlistRepository = wishlistRepository;
        this.myraAiService = myraAiService;
    }

    private boolean isAuthorized(String userId, String requesterId) {
        if (userId == null || userId.isBlank()) return false;
        return requesterId == null || requesterId.isBlank() || userId.equals(requesterId);
    }

    private ResponseEntity<Map<String, String>> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Access denied: users can only access their own profile data."));
    }

    @GetMapping
    public ResponseEntity<?> getProfile(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return profileRepository.findById(userId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Profile not found")));
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody UserProfile payload
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        payload.setUserId(userId);
        payload.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(profileRepository.save(payload));
    }

    @GetMapping("/preferences")
    public ResponseEntity<?> getPreferences(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        UserPreference pref = preferenceRepository.findById(userId).orElseGet(() -> {
            UserPreference defaults = new UserPreference();
            defaults.setUserId(userId);
            return defaults;
        });
        return ResponseEntity.ok(pref);
    }

    @PutMapping("/preferences")
    public ResponseEntity<?> updatePreferences(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody UserPreference payload
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        payload.setUserId(userId);
        payload.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(preferenceRepository.save(payload));
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getUserBookings(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(bookingRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @GetMapping("/wishlist")
    public ResponseEntity<?> getUserWishlist(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(wishlistRepository.findByUserIdOrderBySavedAtDesc(userId));
    }

    @GetMapping("/travellers")
    public ResponseEntity<?> getTravellers(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(travellerRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @PostMapping("/travellers")
    public ResponseEntity<?> addTraveller(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody SavedTraveller traveller
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        if (traveller.getId() == null || traveller.getId().isBlank()) {
            traveller.setId("trv-" + UUID.randomUUID().toString().substring(0, 8));
        }
        traveller.setUserId(userId);
        traveller.setCreatedAt(Instant.now());
        return ResponseEntity.status(HttpStatus.CREATED).body(travellerRepository.save(traveller));
    }

    @PutMapping("/travellers/{id}")
    public ResponseEntity<?> updateTraveller(
            @PathVariable String userId,
            @PathVariable String id,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody SavedTraveller payload
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return travellerRepository.findByIdAndUserId(id, userId)
                .<ResponseEntity<?>>map(existing -> {
                    payload.setId(existing.getId());
                    payload.setUserId(userId);
                    payload.setCreatedAt(existing.getCreatedAt());
                    return ResponseEntity.ok(travellerRepository.save(payload));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Traveller not found")));
    }

    @DeleteMapping("/travellers/{id}")
    public ResponseEntity<?> deleteTraveller(
            @PathVariable String userId,
            @PathVariable String id,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return travellerRepository.findByIdAndUserId(id, userId)
                .<ResponseEntity<?>>map(existing -> {
                    travellerRepository.delete(existing);
                    return ResponseEntity.ok(Map.of("removed", id));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Traveller not found")));
    }

    @GetMapping("/documents")
    public ResponseEntity<?> getDocuments(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(documentRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @PostMapping("/documents")
    public ResponseEntity<?> addDocument(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody TravelDocument document
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        if (document.getId() == null || document.getId().isBlank()) {
            document.setId("doc-" + UUID.randomUUID().toString().substring(0, 8));
        }
        document.setUserId(userId);
        document.setCreatedAt(Instant.now());
        return ResponseEntity.status(HttpStatus.CREATED).body(documentRepository.save(document));
    }

    @DeleteMapping("/documents/{id}")
    public ResponseEntity<?> deleteDocument(
            @PathVariable String userId,
            @PathVariable String id,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return documentRepository.findByIdAndUserId(id, userId)
                .<ResponseEntity<?>>map(existing -> {
                    documentRepository.delete(existing);
                    return ResponseEntity.ok(Map.of("removed", id));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Document not found")));
    }

    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(notificationRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<?> markNotificationRead(
            @PathVariable String userId,
            @PathVariable String id,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return notificationRepository.findByIdAndUserId(id, userId)
                .<ResponseEntity<?>>map(existing -> {
                    existing.setRead(true);
                    return ResponseEntity.ok(notificationRepository.save(existing));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Notification not found")));
    }

    @GetMapping("/support-tickets")
    public ResponseEntity<?> getSupportTickets(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(supportRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @PostMapping("/support-tickets")
    public ResponseEntity<?> createSupportTicket(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody SupportTicket ticket
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        if (ticket.getId() == null || ticket.getId().isBlank()) {
            ticket.setId("SUP-" + (1000 + new Random().nextInt(8999)));
        }
        ticket.setUserId(userId);
        ticket.setStatus("Open");
        ticket.setCreatedAt(Instant.now());
        return ResponseEntity.status(HttpStatus.CREATED).body(supportRepository.save(ticket));
    }

    @PostMapping("/ai-recommendations")
    public ResponseEntity<?> getPersonalizedAiRecommendations(
            @PathVariable String userId,
            @RequestHeader(value = "X-User-Id", required = false) String requesterId,
            @RequestBody Map<String, Object> request
    ) {
        if (!isAuthorized(userId, requesterId)) return forbidden();
        return ResponseEntity.ok(myraAiService.recommendForProfile(request));
    }
}

