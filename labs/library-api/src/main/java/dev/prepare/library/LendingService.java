package dev.prepare.library;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LendingService {
    private final Copies copies;
    private final Loans loans;

    public LendingService(Copies copies, Loans loans) {
        this.copies = copies;
        this.loans = loans;
    }

    public static class Unavailable extends RuntimeException {}

    @Transactional
    public long borrow(long copyId, String borrower) {
        if (copies.claim(copyId) != 1) {
            throw new Unavailable();
        }
        // A failed insert must roll back the claim as well.
        Loan loan = new Loan(copies.getReferenceById(copyId), borrower);
        return loans.save(loan).getId();
    }
}
