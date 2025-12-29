package com.aurora.events.controller;

import com.aurora.events.dto.request.PurchaseRequest;
import com.aurora.events.dto.response.PurchaseResponse;
import com.aurora.events.dto.response.TicketResponse;
import com.aurora.events.entity.User;
import com.aurora.events.service.PurchaseService;
import com.aurora.events.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PurchaseController {

    private final PurchaseService purchaseService;
    private final TicketService ticketService;

    @PostMapping("/purchases")
    public ResponseEntity<PurchaseResponse> purchaseTickets(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody PurchaseRequest request) {
        PurchaseResponse response = purchaseService.purchaseTickets(user.getId(), request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/purchases")
    public ResponseEntity<List<PurchaseResponse>> getUserPurchases(
            @AuthenticationPrincipal User user) {
        List<PurchaseResponse> purchases = purchaseService.getUserPurchases(user.getId());
        return ResponseEntity.ok(purchases);
    }

    @GetMapping("/user/purchases/{id}")
    public ResponseEntity<PurchaseResponse> getPurchaseDetails(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        PurchaseResponse purchase = purchaseService.getPurchaseById(user.getId(), id);
        return ResponseEntity.ok(purchase);
    }

    @GetMapping("/user/tickets")
    public ResponseEntity<List<TicketResponse>> getUserTickets(
            @AuthenticationPrincipal User user) {
        List<TicketResponse> tickets = ticketService.getUserTickets(user.getId());
        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/user/tickets/{id}")
    public ResponseEntity<TicketResponse> getTicketDetails(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        TicketResponse ticket = purchaseService.getTicketById(user.getId(), id);
        return ResponseEntity.ok(ticket);
    }

    @GetMapping(value = "/user/tickets/{id}/qr", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getTicketQRCode(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        byte[] qrCode = purchaseService.getTicketQRCode(user.getId(), id);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(qrCode);
    }
}
