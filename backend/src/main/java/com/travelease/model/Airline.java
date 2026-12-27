package com.travelease.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "airlines")
public class Airline {
    @Id
    private String code;
    private String name;
    private String airlineType;
    private String region;
    private String colorHex;
    private String bgHex;
    private String baggageAllowance;
    private boolean extraBaggage;

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAirlineType() { return airlineType; }
    public void setAirlineType(String airlineType) { this.airlineType = airlineType; }
    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }
    public String getColorHex() { return colorHex; }
    public void setColorHex(String colorHex) { this.colorHex = colorHex; }
    public String getBgHex() { return bgHex; }
    public void setBgHex(String bgHex) { this.bgHex = bgHex; }
    public String getBaggageAllowance() { return baggageAllowance; }
    public void setBaggageAllowance(String baggageAllowance) { this.baggageAllowance = baggageAllowance; }
    public boolean isExtraBaggage() { return extraBaggage; }
    public void setExtraBaggage(boolean extraBaggage) { this.extraBaggage = extraBaggage; }
}

