package com.aurora.events.repository;

import com.aurora.events.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    
    List<Purchase> findByUserId(Long userId);
    
    List<Purchase> findByUserIdOrderByPurchasedAtDesc(Long userId);
    
    Optional<Purchase> findByIdAndUserId(Long id, Long userId);
}
