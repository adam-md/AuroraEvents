package com.aurora.events.controller;

import com.aurora.events.dto.request.EventRequest;
import com.aurora.events.dto.request.TicketCategoryRequest;
import com.aurora.events.dto.response.EventResponse;
import com.aurora.events.dto.response.TicketCategoryResponse;
import com.aurora.events.dto.response.TicketResponse;
import com.aurora.events.service.EventService;
import com.aurora.events.service.TicketCategoryService;
import com.aurora.events.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final EventService eventService;
    private final TicketCategoryService ticketCategoryService;
    private final TicketService ticketService;

    // ==================== Event Management ====================

    @PostMapping("/events")
    public ResponseEntity<EventResponse> createEvent(@Valid @RequestBody EventRequest request) {
        EventResponse response = eventService.createEvent(request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<EventResponse> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody EventRequest request) {
        EventResponse response = eventService.updateEvent(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/events/{id}/deactivate")
    public ResponseEntity<Void> deactivateEvent(@PathVariable Long id) {
        eventService.deactivateEvent(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== Ticket Category Management ====================

    @PostMapping("/events/{eventId}/categories")
    public ResponseEntity<TicketCategoryResponse> createCategory(
            @PathVariable Long eventId,
            @Valid @RequestBody TicketCategoryRequest request) {
        TicketCategoryResponse response = ticketCategoryService.createCategory(eventId, request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<TicketCategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody TicketCategoryRequest request) {
        TicketCategoryResponse response = ticketCategoryService.updateCategory(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        ticketCategoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== Ticket Management ====================

    @GetMapping("/tickets")
    public ResponseEntity<List<TicketResponse>> getAllTickets() {
        List<TicketResponse> tickets = ticketService.getAllTickets();
        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/tickets/{id}")
    public ResponseEntity<TicketResponse> getTicketById(@PathVariable Long id) {
        TicketResponse response = ticketService.getTicketById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/tickets/{id}")
    public ResponseEntity<TicketResponse> updateTicketStatus(
            @PathVariable Long id,
            @RequestParam Boolean used) {
        TicketResponse response = ticketService.updateTicketStatus(id, used);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/tickets/{id}")
    public ResponseEntity<Void> deleteTicket(@PathVariable Long id) {
        ticketService.deleteTicket(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== Ticket Validation ====================

    @GetMapping("/tickets/validate/{qrCode}")
    public ResponseEntity<TicketResponse> validateTicket(@PathVariable String qrCode) {
        TicketResponse response = ticketService.getTicketByQRCode(qrCode);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/tickets/validate/{qrCode}")
    public ResponseEntity<TicketResponse> markTicketUsed(@PathVariable String qrCode) {
        TicketResponse response = ticketService.validateAndMarkUsed(qrCode);
        return ResponseEntity.ok(response);
    }
}
