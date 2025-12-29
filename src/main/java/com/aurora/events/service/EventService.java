package com.aurora.events.service;

import com.aurora.events.dto.request.EventRequest;
import com.aurora.events.dto.response.EventResponse;
import com.aurora.events.dto.response.TicketCategoryResponse;
import com.aurora.events.entity.Event;
import com.aurora.events.exception.ResourceNotFoundException;
import com.aurora.events.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;

    public List<EventResponse> getAllActiveEvents() {
        return eventRepository.findByActiveTrueOrderByEventDateAsc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public EventResponse getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));
        return mapToResponseWithCategories(event);
    }

    @Transactional
    public EventResponse createEvent(EventRequest request) {
        Event event = Event.builder()
                .name(request.getName())
                .description(request.getDescription())
                .venue(request.getVenue())
                .eventDate(request.getEventDate())
                .imageUrl(request.getImageUrl())
                .active(request.getActive() != null ? request.getActive() : true)
                .build();

        event = eventRepository.save(event);
        return mapToResponse(event);
    }

    @Transactional
    public EventResponse updateEvent(Long id, EventRequest request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));

        event.setName(request.getName());
        event.setDescription(request.getDescription());
        event.setVenue(request.getVenue());
        event.setEventDate(request.getEventDate());
        event.setImageUrl(request.getImageUrl());
        if (request.getActive() != null) {
            event.setActive(request.getActive());
        }

        event = eventRepository.save(event);
        return mapToResponse(event);
    }

    @Transactional
    public void deleteEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));
        eventRepository.delete(event);
    }

    @Transactional
    public void deactivateEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));
        event.setActive(false);
        eventRepository.save(event);
    }

    private EventResponse mapToResponse(Event event) {
        return EventResponse.builder()
                .id(event.getId())
                .name(event.getName())
                .description(event.getDescription())
                .venue(event.getVenue())
                .eventDate(event.getEventDate())
                .imageUrl(event.getImageUrl())
                .active(event.getActive())
                .createdAt(event.getCreatedAt())
                .build();
    }

    private EventResponse mapToResponseWithCategories(Event event) {
        List<TicketCategoryResponse> categories = event.getTicketCategories().stream()
                .map(category -> TicketCategoryResponse.builder()
                        .id(category.getId())
                        .eventId(event.getId())
                        .eventName(event.getName())
                        .name(category.getName())
                        .description(category.getDescription())
                        .price(category.getPrice())
                        .totalQuantity(category.getTotalQuantity())
                        .availableQuantity(category.getAvailableQuantity())
                        .build())
                .collect(Collectors.toList());

        return EventResponse.builder()
                .id(event.getId())
                .name(event.getName())
                .description(event.getDescription())
                .venue(event.getVenue())
                .eventDate(event.getEventDate())
                .imageUrl(event.getImageUrl())
                .active(event.getActive())
                .createdAt(event.getCreatedAt())
                .ticketCategories(categories)
                .build();
    }
}
