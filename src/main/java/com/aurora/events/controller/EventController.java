package com.aurora.events.controller;

import com.aurora.events.dto.response.EventResponse;
import com.aurora.events.dto.response.TicketCategoryResponse;
import com.aurora.events.service.EventService;
import com.aurora.events.service.TicketCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final TicketCategoryService ticketCategoryService;

    @GetMapping
    public ResponseEntity<List<EventResponse>> getAllEvents() {
        List<EventResponse> events = eventService.getAllActiveEvents();
        return ResponseEntity.ok(events);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventResponse> getEventById(@PathVariable Long id) {
        EventResponse event = eventService.getEventById(id);
        return ResponseEntity.ok(event);
    }

    @GetMapping("/{eventId}/categories")
    public ResponseEntity<List<TicketCategoryResponse>> getEventCategories(@PathVariable Long eventId) {
        List<TicketCategoryResponse> categories = ticketCategoryService.getCategoriesByEventId(eventId);
        return ResponseEntity.ok(categories);
    }
}
