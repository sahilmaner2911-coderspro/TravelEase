package com.travelease.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "flights")
public class Flight {
    @Id
    private String id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "airline_code", nullable = false)
    private Airline airline;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "from_airport_code", nullable = false)
    private Airport fromAirport;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "to_airport_code", nullable = false)
    private Airport toAirport;

    private String flightNumber;
    private LocalDate departureDate;
    private String departTime;
    private String arriveTime;
    private int durationMins;
    private int stopsCount;
    private String cabinClass;
    private int priceInr;
    private Integer studentPriceInr;
    private boolean studentEligible;
    private boolean checkInIncluded;
    private boolean extraBaggage;
    private boolean refundable;
    private boolean freeCancellation;
    private boolean freeSeatSelection;
    private int seatsLeft;
    private boolean isDemo = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Airline getAirline() { return airline; }
    public void setAirline(Airline airline) { this.airline = airline; }
    public Airport getFromAirport() { return fromAirport; }
    public void setFromAirport(Airport fromAirport) { this.fromAirport = fromAirport; }
    public Airport getToAirport() { return toAirport; }
    public void setToAirport(Airport toAirport) { this.toAirport = toAirport; }
    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
    public LocalDate getDepartureDate() { return departureDate; }
    public void setDepartureDate(LocalDate departureDate) { this.departureDate = departureDate; }
    public String getDepartTime() { return departTime; }
    public void setDepartTime(String departTime) { this.departTime = departTime; }
    public String getArriveTime() { return arriveTime; }
    public void setArriveTime(String arriveTime) { this.arriveTime = arriveTime; }
    public int getDurationMins() { return durationMins; }
    public void setDurationMins(int durationMins) { this.durationMins = durationMins; }
    public int getStopsCount() { return stopsCount; }
    public void setStopsCount(int stopsCount) { this.stopsCount = stopsCount; }
    public String getCabinClass() { return cabinClass; }
    public void setCabinClass(String cabinClass) { this.cabinClass = cabinClass; }
    public int getPriceInr() { return priceInr; }
    public void setPriceInr(int priceInr) { this.priceInr = priceInr; }
    public Integer getStudentPriceInr() { return studentPriceInr; }
    public void setStudentPriceInr(Integer studentPriceInr) { this.studentPriceInr = studentPriceInr; }
    public boolean isStudentEligible() { return studentEligible; }
    public void setStudentEligible(boolean studentEligible) { this.studentEligible = studentEligible; }
    public boolean isCheckInIncluded() { return checkInIncluded; }
    public void setCheckInIncluded(boolean checkInIncluded) { this.checkInIncluded = checkInIncluded; }
    public boolean isExtraBaggage() { return extraBaggage; }
    public void setExtraBaggage(boolean extraBaggage) { this.extraBaggage = extraBaggage; }
    public boolean isRefundable() { return refundable; }
    public void setRefundable(boolean refundable) { this.refundable = refundable; }
    public boolean isFreeCancellation() { return freeCancellation; }
    public void setFreeCancellation(boolean freeCancellation) { this.freeCancellation = freeCancellation; }
    public boolean isFreeSeatSelection() { return freeSeatSelection; }
    public void setFreeSeatSelection(boolean freeSeatSelection) { this.freeSeatSelection = freeSeatSelection; }
    public int getSeatsLeft() { return seatsLeft; }
    public void setSeatsLeft(int seatsLeft) { this.seatsLeft = seatsLeft; }
    public boolean isDemo() { return isDemo; }
    public void setDemo(boolean demo) { isDemo = demo; }
}

