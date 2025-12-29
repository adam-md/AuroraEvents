package com.aurora.events.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class TicketLimitExceededException extends RuntimeException {
    
    public TicketLimitExceededException(String message) {
        super(message);
    }
    
    public TicketLimitExceededException(int currentCount, int requested, int limit) {
        super(String.format("Ticket limit exceeded. You already have %d tickets, requested %d more, but limit is %d per category.", 
                currentCount, requested, limit));
    }
}
