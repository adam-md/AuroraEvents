package com.aurora.events.repository;

import com.aurora.events.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    
    List<Ticket> findByPurchaseUserId(Long userId);
    
    Optional<Ticket> findByQrCode(String qrCode);
    
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.purchase.user.id = :userId AND t.category.id = :categoryId")
    long countByUserIdAndCategoryId(@Param("userId") Long userId, @Param("categoryId") Long categoryId);
    
    List<Ticket> findByPurchaseId(Long purchaseId);
    
    Optional<Ticket> findByIdAndPurchaseUserId(Long id, Long userId);
}
