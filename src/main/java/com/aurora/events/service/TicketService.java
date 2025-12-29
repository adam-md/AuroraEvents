package com.aurora.events.service;

import com.aurora.events.dto.response.TicketResponse;
import com.aurora.events.entity.Ticket;
import com.aurora.events.entity.TicketCategory;
import com.aurora.events.exception.BadRequestException;
import com.aurora.events.exception.ResourceNotFoundException;
import com.aurora.events.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepository;
    private final QRCodeService qrCodeService;

    public List<TicketResponse> getUserTickets(Long userId) {
        return ticketRepository.findByPurchaseUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TicketResponse> getAllTickets() {
        return ticketRepository.findAll()
                .stream()
                .map(this::mapToResponseWithQRImage)
                .collect(Collectors.toList());
    }

    public TicketResponse getTicketById(Long id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", id));
        return mapToResponseWithQRImage(ticket);
    }

    @Transactional
    public TicketResponse updateTicketStatus(Long id, Boolean used) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", id));
        ticket.setUsed(used);
        ticket = ticketRepository.save(ticket);
        return mapToResponse(ticket);
    }

    @Transactional
    public void deleteTicket(Long id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket", id));

        // Update available quantity in category
        TicketCategory category = ticket.getCategory();
        category.setAvailableQuantity(category.getAvailableQuantity() + 1);

        ticketRepository.delete(ticket);
    }

    public TicketResponse getTicketByQRCode(String qrCode) {
        Ticket ticket = ticketRepository.findByQrCode(qrCode)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with QR code: " + qrCode));
        return mapToResponseWithQRImage(ticket);
    }

    @Transactional
    public TicketResponse validateAndMarkUsed(String qrCode) {
        Ticket ticket = ticketRepository.findByQrCode(qrCode)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with QR code: " + qrCode));

        if (ticket.getUsed()) {
            throw new BadRequestException("Ticket has already been used");
        }

        ticket.setUsed(true);
        ticket = ticketRepository.save(ticket);
        return mapToResponse(ticket);
    }

    private TicketResponse mapToResponse(Ticket ticket) {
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

    private TicketResponse mapToResponseWithQRImage(Ticket ticket) {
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
