package com.aurora.events.repository;

import com.aurora.events.entity.TicketCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TicketCategoryRepository extends JpaRepository<TicketCategory, Long> {
    
    List<TicketCategory> findByEventId(Long eventId);
    
    Optional<TicketCategory> findByIdAndEventId(Long id, Long eventId);
    
    List<TicketCategory> findByEventIdAndAvailableQuantityGreaterThan(Long eventId, Integer quantity);
}
