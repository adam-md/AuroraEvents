package com.aurora.events.service;

import com.aurora.events.dto.request.PurchaseItemRequest;
import com.aurora.events.dto.request.PurchaseRequest;
import com.aurora.events.dto.response.PurchaseResponse;
import com.aurora.events.dto.response.TicketResponse;
import com.aurora.events.entity.Purchase;
import com.aurora.events.entity.Ticket;
import com.aurora.events.entity.TicketCategory;
import com.aurora.events.entity.User;
import com.aurora.events.exception.InsufficientTicketsException;
import com.aurora.events.exception.ResourceNotFoundException;
import com.aurora.events.exception.TicketLimitExceededException;
import com.aurora.events.repository.PurchaseRepository;
import com.aurora.events.repository.TicketCategoryRepository;
import com.aurora.events.repository.TicketRepository;
import com.aurora.events.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private static final int MAX_TICKETS_PER_CATEGORY = 4;

    private final PurchaseRepository purchaseRepository;
    private final TicketRepository ticketRepository;
    private final TicketCategoryRepository ticketCategoryRepository;
    private final UserRepository userRepository;
    private final QRCodeService qrCodeService;

    @Transactional
    public PurchaseResponse purchaseTickets(Long userId, PurchaseRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        List<Ticket> allTickets = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        // Create purchase first
        Purchase purchase = Purchase.builder()
                .user(user)
                .totalAmount(BigDecimal.ZERO)
                .build();
        purchase = purchaseRepository.save(purchase);

        for (PurchaseItemRequest item : request.getItems()) {
            TicketCategory category = ticketCategoryRepository.findById(item.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ticket Category", item.getCategoryId()));

            // Check ticket limit per user per category
            long currentCount = ticketRepository.countByUserIdAndCategoryId(userId, item.getCategoryId());
            if (currentCount + item.getQuantity() > MAX_TICKETS_PER_CATEGORY) {
                throw new TicketLimitExceededException((int) currentCount, item.getQuantity(), MAX_TICKETS_PER_CATEGORY);
            }

            // Check availability
            if (category.getAvailableQuantity() < item.getQuantity()) {
                throw new InsufficientTicketsException(category.getName(), category.getAvailableQuantity(), item.getQuantity());
            }

            // Create tickets
            for (int i = 0; i < item.getQuantity(); i++) {
                String qrCode = qrCodeService.generateUniqueCode();
                
                Ticket ticket = Ticket.builder()
                        .category(category)
                        .purchase(purchase)
                        .qrCode(qrCode)
                        .used(false)
                        .build();
                
                allTickets.add(ticket);
            }

            // Update available quantity
            category.setAvailableQuantity(category.getAvailableQuantity() - item.getQuantity());
            ticketCategoryRepository.save(category);

            // Calculate total
            totalAmount = totalAmount.add(category.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }

        // Save all tickets
        ticketRepository.saveAll(allTickets);

        // Update purchase total
        purchase.setTotalAmount(totalAmount);
        purchase.setTickets(allTickets);
        purchase = purchaseRepository.save(purchase);

        return mapToResponse(purchase);
    }

    public List<PurchaseResponse> getUserPurchases(Long userId) {
        return purchaseRepository.findByUserIdOrderByPurchasedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public PurchaseResponse getPurchaseById(Long userId, Long purchaseId) {
        Purchase purchase = purchaseRepository.findByIdAndUserId(purchaseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase", purchaseId));
        return mapToResponseWithQRImages(purchase);
    }

    public TicketResponse getTicketById(Long userId, Long ticketId) {
        Ticket ticket = ticketRepository.findByIdAndPurchaseUserId(ticketId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", ticketId));
        return mapTicketToResponseWithQRImage(ticket);
    }

    public byte[] getTicketQRCode(Long userId, Long ticketId) {
        Ticket ticket = ticketRepository.findByIdAndPurchaseUserId(ticketId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", ticketId));
        return qrCodeService.generateQRCodeBytes(ticket.getQrCode());
    }

    private PurchaseResponse mapToResponse(Purchase purchase) {
        List<TicketResponse> ticketResponses = purchase.getTickets().stream()
                .map(this::mapTicketToResponse)
                .collect(Collectors.toList());

        return PurchaseResponse.builder()
                .id(purchase.getId())
                .totalAmount(purchase.getTotalAmount())
                .purchasedAt(purchase.getPurchasedAt())
                .tickets(ticketResponses)
                .build();
    }

    private PurchaseResponse mapToResponseWithQRImages(Purchase purchase) {
        List<TicketResponse> ticketResponses = purchase.getTickets().stream()
                .map(this::mapTicketToResponseWithQRImage)
                .collect(Collectors.toList());

        return PurchaseResponse.builder()
                .id(purchase.getId())
                .totalAmount(purchase.getTotalAmount())
                .purchasedAt(purchase.getPurchasedAt())
                .tickets(ticketResponses)
                .build();
    }

    private TicketResponse mapTicketToResponse(Ticket ticket) {
        TicketCategory category = ticket.getCategory();
        return TicketResponse.builder()
                .id(ticket.getId())
                .eventName(category.getEvent().getName())
                .categoryName(category.getName())
                .venue(category.getEvent().getVenue())
                .eventDate(category.getEvent().getEventDate())
                .qrCode(ticket.getQrCode())
                .used(ticket.getUsed())
                .createdAt(ticket.getCreatedAt())
                .build();
    }

    private TicketResponse mapTicketToResponseWithQRImage(Ticket ticket) {
        TicketCategory category = ticket.getCategory();
        String qrImage = qrCodeService.generateQRCodeImage(ticket.getQrCode());
        
        return TicketResponse.builder()
                .id(ticket.getId())
                .eventName(category.getEvent().getName())
                .categoryName(category.getName())
                .venue(category.getEvent().getVenue())
                .eventDate(category.getEvent().getEventDate())
                .qrCode(ticket.getQrCode())
                .qrCodeImage(qrImage)
                .used(ticket.getUsed())
                .createdAt(ticket.getCreatedAt())
                .build();
    }
}
