package dev.prepare.library;

import jakarta.persistence.*;

@Entity
public class Loan {
    @Id @GeneratedValue private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private BookCopy copy;
    @Column(nullable = false)
    private String borrower;

    protected Loan() {}

    public Loan(BookCopy copy, String borrower) {
        this.copy = copy;
        this.borrower = borrower;
    }

    public Long getId() {
        return id;
    }
}
