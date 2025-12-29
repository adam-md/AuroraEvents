package com.aurora.events.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class InsufficientTicketsException extends RuntimeException {
    
    public InsufficientTicketsException(String message) {
        super(message);
    }
    
    public InsufficientTicketsException(String categoryName, int available, int requested) {
        super(String.format("Insufficient tickets for category '%s'. Available: %d, Requested: %d", 
                categoryName, available, requested));
    }
}
