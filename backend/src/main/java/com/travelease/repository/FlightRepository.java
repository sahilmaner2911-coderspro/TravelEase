package com.travelease.repository;

import com.travelease.model.Flight;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface FlightRepository extends JpaRepository<Flight, String> {
    List<Flight> findByFromAirportCityIgnoreCaseAndToAirportCityIgnoreCaseAndDepartureDate(
            String fromCity, String toCity, LocalDate departureDate
    );
}

