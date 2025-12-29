package com.aurora.events.service;

import com.aurora.events.dto.request.TicketCategoryRequest;
import com.aurora.events.dto.response.TicketCategoryResponse;
import com.aurora.events.entity.Event;
import com.aurora.events.entity.TicketCategory;
import com.aurora.events.exception.ResourceNotFoundException;
import com.aurora.events.repository.EventRepository;
import com.aurora.events.repository.TicketCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TicketCategoryService {

    private final TicketCategoryRepository ticketCategoryRepository;
    private final EventRepository eventRepository;

    public List<TicketCategoryResponse> getCategoriesByEventId(Long eventId) {
        // Verify event exists
        if (!eventRepository.existsById(eventId)) {
            throw new ResourceNotFoundException("Event", eventId);
        }

        return ticketCategoryRepository.findByEventId(eventId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public TicketCategoryResponse getCategoryById(Long id) {
        TicketCategory category = ticketCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket Category", id));
        return mapToResponse(category);
    }

    @Transactional
    public TicketCategoryResponse createCategory(Long eventId, TicketCategoryRequest request) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", eventId));

        TicketCategory category = TicketCategory.builder()
                .event(event)
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .totalQuantity(request.getTotalQuantity())
                .availableQuantity(request.getTotalQuantity()) // Initially all tickets are available
                .build();

        category = ticketCategoryRepository.save(category);
        return mapToResponse(category);
    }

    @Transactional
    public TicketCategoryResponse updateCategory(Long id, TicketCategoryRequest request) {
        TicketCategory category = ticketCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket Category", id));

        // Calculate the difference in total quantity
        int quantityDiff = request.getTotalQuantity() - category.getTotalQuantity();
        int newAvailable = category.getAvailableQuantity() + quantityDiff;
        
        // Ensure available quantity is not negative
        if (newAvailable < 0) {
            newAvailable = 0;
        }

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setPrice(request.getPrice());
        category.setTotalQuantity(request.getTotalQuantity());
        category.setAvailableQuantity(newAvailable);

        category = ticketCategoryRepository.save(category);
        return mapToResponse(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        TicketCategory category = ticketCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket Category", id));
        ticketCategoryRepository.delete(category);
    }

    private TicketCategoryResponse mapToResponse(TicketCategory category) {
        return TicketCategoryResponse.builder()
                .id(category.getId())
                .eventId(category.getEvent().getId())
                .eventName(category.getEvent().getName())
                .name(category.getName())
                .description(category.getDescription())
                .price(category.getPrice())
                .totalQuantity(category.getTotalQuantity())
                .availableQuantity(category.getAvailableQuantity())
                .build();
    }
}
