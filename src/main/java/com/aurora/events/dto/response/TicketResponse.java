package com.aurora.events.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketResponse {
    
    private Long id;
    private String eventName;
    private String categoryName;
    private String venue;
    private LocalDateTime eventDate;
    private String qrCode;
    private String qrCodeImage; // Base64 encoded image
    private Boolean used;
    private LocalDateTime createdAt;
}
