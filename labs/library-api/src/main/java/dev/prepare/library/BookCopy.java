package dev.prepare.library;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class BookCopy {
    @Id private Long id;
    private boolean available;

    protected BookCopy() {}

    public BookCopy(long id) {
        this.id = id;
        this.available = true;
    }

    public boolean isAvailable() {
        return available;
    }
}
