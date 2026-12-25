package dev.prepare.library;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class LoanController {
    private final LendingService service;

    public LoanController(LendingService service) {
        this.service = service;
    }

    // A label for a local exercise only. A real API must verify identity.
    public record Request(@NotBlank @Size(max = 60) String borrower) {}
    public record Receipt(long loanId, long copyId) {}

    @PostMapping("/copies/{id}/loans")
    @ResponseStatus(HttpStatus.CREATED)
    public Receipt borrow(@PathVariable("id") long id, @Valid @RequestBody Request input) {
        return new Receipt(service.borrow(id, input.borrower()), id);
    }

    @ExceptionHandler(LendingService.Unavailable.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public String unavailable() {
        return "No available copy";
    }
}
