package com.aurora.events.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseResponse {
    
    private Long id;
    private BigDecimal totalAmount;
    private LocalDateTime purchasedAt;
    private List<TicketResponse> tickets;
}
