package com.gitanjali.api.common;

/** The request is valid but clashes with existing data (e.g. deleting a batch that still has students). */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
