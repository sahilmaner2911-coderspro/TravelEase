package com.travelease.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "user_preferences")
public class UserPreference {
    @Id
    private String userId;
    private String countryCode = "IN";
    private String currencyCode = "INR";
    private String languageCode = "en";
    private String preferredAirlinesCsv;
    private String cabinClass = "Economy";
    private String seatPreference = "Window";
    private String mealPreference = "Vegetarian";
    private String hotelCategory = "4-Star";
    private String budgetTier = "Moderate";
    private boolean aiConsent = false;
    private Instant updatedAt = Instant.now();

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getCountryCode() { return countryCode; }
    public void setCountryCode(String countryCode) { this.countryCode = countryCode; }
    public String getCurrencyCode() { return currencyCode; }
    public void setCurrencyCode(String currencyCode) { this.currencyCode = currencyCode; }
    public String getLanguageCode() { return languageCode; }
    public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }
    public String getPreferredAirlinesCsv() { return preferredAirlinesCsv; }
    public void setPreferredAirlinesCsv(String preferredAirlinesCsv) { this.preferredAirlinesCsv = preferredAirlinesCsv; }
    public String getCabinClass() { return cabinClass; }
    public void setCabinClass(String cabinClass) { this.cabinClass = cabinClass; }
    public String getSeatPreference() { return seatPreference; }
    public void setSeatPreference(String seatPreference) { this.seatPreference = seatPreference; }
    public String getMealPreference() { return mealPreference; }
    public void setMealPreference(String mealPreference) { this.mealPreference = mealPreference; }
    public String getHotelCategory() { return hotelCategory; }
    public void setHotelCategory(String hotelCategory) { this.hotelCategory = hotelCategory; }
    public String getBudgetTier() { return budgetTier; }
    public void setBudgetTier(String budgetTier) { this.budgetTier = budgetTier; }
    public boolean isAiConsent() { return aiConsent; }
    public void setAiConsent(boolean aiConsent) { this.aiConsent = aiConsent; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

