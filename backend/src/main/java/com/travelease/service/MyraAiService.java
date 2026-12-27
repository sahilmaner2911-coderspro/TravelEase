package com.travelease.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service
public class MyraAiService {

    @Value("${travelease.ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${travelease.ai.gemini.model:gemini-3.8-flash}")
    private String geminiModel;

    private final RestClient restClient = RestClient.create();

    @SuppressWarnings("unchecked")
    private String callGemini(String prompt) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel + ":generateContent";
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of(
                        "parts", List.of(Map.of("text", prompt))
                ))
        );
        Map<String, Object> response = restClient.post()
                .uri(url)
                .header("x-goog-api-key", geminiApiKey)
                .body(body)
                .retrieve()
                .body(Map.class);
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        return String.valueOf(parts.get(0).get("text"));
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> answerQuery(Map<String, Object> request) {
        String query = String.valueOf(request.getOrDefault("query", ""));
        String from = String.valueOf(request.getOrDefault("from", "Pune"));
        String to = String.valueOf(request.getOrDefault("to", "Goa"));

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return Map.of(
                    "mode", "demo",
                    "summary", "Gemini API key is not configured on the backend yet. Showing placeholder Myra.AI response for " + from + " -> " + to + " query: \"" + query + "\".",
                    "appliedFilters", Map.of(),
                    "recommendations", List.of()
            );
        }

        String prompt = "You are Myra.AI, the TravelEase flight assistant. Answer concisely for route "
                + from + " to " + to + ". User question: " + query;

        String summary = "Myra.AI processed your request.";
        try {
            summary = callGemini(prompt);
        } catch (Exception ignored) {
            return Map.of(
                    "mode", "demo",
                    "summary", "Unable to reach Gemini API right now. Please verify GEMINI_API_KEY and network access.",
                    "appliedFilters", Map.of(),
                    "recommendations", List.of()
            );
        }

        return Map.of(
                "mode", "gemini-live",
                "summary", summary,
                "appliedFilters", Map.of(),
                "recommendations", List.of()
        );
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> recommendForProfile(Map<String, Object> request) {
        boolean consent = Boolean.TRUE.equals(request.get("aiConsent"));
        if (!consent) {
            return Map.of(
                    "mode", "consent-required",
                    "summary", "Enable AI personalization consent to receive tailored destination suggestions based on your profile.",
                    "recommendations", List.of()
            );
        }

        String budgetTier = String.valueOf(request.getOrDefault("budgetTier", "Moderate"));
        String cabinClass = String.valueOf(request.getOrDefault("cabinClass", "Economy"));
        String hotelCategory = String.valueOf(request.getOrDefault("hotelCategory", "4-Star"));
        String promptNote = String.valueOf(request.getOrDefault("query", ""));

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return Map.of(
                    "mode", "demo",
                    "summary", "Gemini API key is not configured on the backend yet. Returning placeholder suggestions for "
                            + budgetTier + " budget, " + cabinClass + " cabin, and " + hotelCategory + " stays.",
                    "recommendations", List.of()
            );
        }

        String prompt = "You are Myra.AI, TravelEase personal concierge. Suggest 3 destinations for a traveler preferring "
                + budgetTier + " budget, " + cabinClass + " cabin, " + hotelCategory + " hotels. "
                + "Additional note: " + promptNote + ". Keep it concise and actionable.";

        String summary;
        try {
            summary = callGemini(prompt);
        } catch (Exception ignored) {
            return Map.of(
                    "mode", "demo",
                    "summary", "Unable to reach Gemini API right now. Please verify GEMINI_API_KEY and model availability.",
                    "recommendations", List.of()
            );
        }

        return Map.of(
                "mode", "gemini-live",
                "summary", summary,
                "recommendations", List.of()
        );
    }

    public Map<String, Object> planTripChatbot(Map<String, Object> request) {
        String message = String.valueOf(request.getOrDefault("message", ""));
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return Map.of(
                    "mode", "local",
                    "summary", "Gemini API key is not configured on the backend yet.",
                    "itinerary", List.of()
            );
        }

        String prompt = "You are TravelEase AI, a friendly Indian & worldwide travel planner. "
                + "The user asked: \"" + message + "\". "
                + "Write a concise, practical day-by-day summary with an approximate budget estimate in INR (₹) "
                + "covering transport, hotel stay, and food/activities, plus recommend the best travel mode (Flight, Train, or Bus).";

        String reply;
        try {
            reply = callGemini(prompt);
        } catch (Exception ex) {
            throw new RuntimeException("Gemini API request failed: " + ex.getMessage(), ex);
        }

        String q = message.toLowerCase();
        String suggestedMode = q.contains("train") ? "trains" : q.contains("bus") ? "bus" : q.contains("hotel") ? "hotels" : "flights";
        String modeLabel = suggestedMode.equals("trains") ? "Train" : suggestedMode.equals("bus") ? "Bus" : suggestedMode.equals("hotels") ? "Hotel" : "Flight";

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("mode", "gemini-live");
        result.put("summary", reply);
        result.put("from", "Pune");
        result.put("destination", "Goa");
        result.put("days", 3);
        result.put("passengers", 2);
        result.put("suggestedMode", suggestedMode);
        result.put("suggestedModeLabel", modeLabel);
        result.put("budget", Map.of("transport", 0, "hotel", 0, "foodAndActivities", 0, "total", 0));
        result.put("itinerary", List.of());
        result.put("actionUrl", "/" + suggestedMode);
        result.put("hotelsUrl", "/hotels");
        return result;
    }
}

