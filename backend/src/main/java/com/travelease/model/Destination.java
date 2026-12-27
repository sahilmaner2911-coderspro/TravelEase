package com.travelease.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "destinations")
public class Destination {
    @Id
    private String id;
    private String name;
    private String stateOrCountry;
    private String tagline;
    private String category;
    private String bestTime;
    private String durationLabel;
    private int startingPriceInr;
    private BigDecimal rating;
    private boolean isInternational;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getStateOrCountry() { return stateOrCountry; }
    public void setStateOrCountry(String stateOrCountry) { this.stateOrCountry = stateOrCountry; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getBestTime() { return bestTime; }
    public void setBestTime(String bestTime) { this.bestTime = bestTime; }
    public String getDurationLabel() { return durationLabel; }
    public void setDurationLabel(String durationLabel) { this.durationLabel = durationLabel; }
    public int getStartingPriceInr() { return startingPriceInr; }
    public void setStartingPriceInr(int startingPriceInr) { this.startingPriceInr = startingPriceInr; }
    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
    public boolean isInternational() { return isInternational; }
    public void setInternational(boolean international) { isInternational = international; }
}

