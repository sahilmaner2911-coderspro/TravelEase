package com.travelease.controller;

import com.travelease.model.*;
import com.travelease.repository.*;
import com.travelease.service.MyraAiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class TravelEaseController {

    private final AirlineRepository airlineRepository;
    private final AirportRepository airportRepository;
    private final DestinationRepository destinationRepository;
    private final FlightRepository flightRepository;
    private final WishlistRepository wishlistRepository;
    private final BookingRepository bookingRepository;
    private final MyraAiService myraAiService;

    public TravelEaseController(
            AirlineRepository airlineRepository,
            AirportRepository airportRepository,
            DestinationRepository destinationRepository,
            FlightRepository flightRepository,
            WishlistRepository wishlistRepository,
            BookingRepository bookingRepository,
            MyraAiService myraAiService
    ) {
        this.airlineRepository = airlineRepository;
        this.airportRepository = airportRepository;
        this.destinationRepository = destinationRepository;
        this.flightRepository = flightRepository;
        this.wishlistRepository = wishlistRepository;
        this.bookingRepository = bookingRepository;
        this.myraAiService = myraAiService;
    }

    @GetMapping("/flights/airlines")
    public List<Airline> getAirlines() {
        return airlineRepository.findAll();
    }

    @GetMapping("/flights/airports")
    public List<Airport> getAirports() {
        return airportRepository.findAll();
    }

    @GetMapping("/flights/search")
    public List<Flight> searchFlights(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(required = false) String date,
            @RequestParam(defaultValue = "Economy") String cabinClass,
            @RequestParam(required = false) String category
    ) {
        LocalDate parsed = (date == null || date.isBlank()) ? LocalDate.now().plusDays(14) : LocalDate.parse(date);
        List<Flight> flights = flightRepository.findByFromAirportCityIgnoreCaseAndToAirportCityIgnoreCaseAndDepartureDate(
                from, to, parsed
        );
        if (category == null || category.isBlank()) return flights;
        boolean wantIntl = "INTERNATIONAL".equalsIgnoreCase(category);
        return flights.stream()
                .filter(f -> (!"India".equalsIgnoreCase(f.getFromAirport().getCountry())
                        || !"India".equalsIgnoreCase(f.getToAirport().getCountry())) == wantIntl)
                .toList();
    }

    @GetMapping("/flights/calendar-prices")
    public List<Map<String, Object>> getCalendarPrices(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(required = false) String date
    ) {
        LocalDate center = (date == null || date.isBlank()) ? LocalDate.now().plusDays(14) : LocalDate.parse(date);
        List<Map<String, Object>> rows = new ArrayList<>();
        for (int offset = -3; offset <= 3; offset++) {
            LocalDate d = center.plusDays(offset);
            if (d.isBefore(LocalDate.now())) continue;
            List<Flight> dayFlights = flightRepository.findByFromAirportCityIgnoreCaseAndToAirportCityIgnoreCaseAndDepartureDate(from, to, d);
            int minPrice = dayFlights.stream().mapToInt(Flight::getPriceInr).min().orElse(0);
            rows.add(Map.of(
                    "date", d.toString(),
                    "price", minPrice,
                    "isSelected", d.equals(center)
            ));
        }
        return rows;
    }

    @GetMapping("/destinations")
    public List<Destination> getDestinations() {
        return destinationRepository.findAll();
    }

    @GetMapping("/wishlist")
    public List<WishlistItem> getWishlist() {
        return wishlistRepository.findAll();
    }

    @PostMapping("/wishlist")
    public WishlistItem addWishlist(@RequestBody WishlistItem item) {
        return wishlistRepository.save(item);
    }

    @DeleteMapping("/wishlist/{id}")
    public ResponseEntity<Map<String, String>> deleteWishlist(@PathVariable String id) {
        wishlistRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("removed", id));
    }

    @GetMapping("/bookings")
    public List<Booking> getBookings() {
        return bookingRepository.findAll();
    }

    @PostMapping("/bookings")
    public Booking createBooking(@RequestBody Booking booking) {
        if (booking.getId() == null || booking.getId().isBlank()) {
            booking.setId("TE-DEMO-" + (1000 + new Random().nextInt(8999)));
        }
        booking.setDemo(true);
        return bookingRepository.save(booking);
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<Map<String, String>> cancelBooking(@PathVariable String id) {
        bookingRepository.findById(id).ifPresent(b -> {
            b.setStatus("Cancelled");
            bookingRepository.save(b);
        });
        return ResponseEntity.ok(Map.of("id", id, "status", "Cancelled"));
    }

    @PostMapping("/ai/travel-assistant")
    public Map<String, Object> askMyra(@RequestBody Map<String, Object> request) {
        return myraAiService.answerQuery(request);
    }

    @PostMapping("/ai/trip-chatbot")
    public Map<String, Object> tripChatbot(@RequestBody Map<String, Object> request) {
        return myraAiService.planTripChatbot(request);
    }
}

