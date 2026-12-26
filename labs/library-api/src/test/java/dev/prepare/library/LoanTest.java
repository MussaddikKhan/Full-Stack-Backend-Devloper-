package dev.prepare.library;

import java.util.concurrent.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.autoconfigure.exclude=" +
        "org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration," +
        "org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration")
@AutoConfigureMockMvc
class LoanTest {
    @Autowired MockMvc api;
    @Autowired Copies copies;
    @Autowired Loans loans;
    @Autowired LendingService service;

    @BeforeEach
    void reset() {
        loans.deleteAll();
        copies.save(new BookCopy(42L));
    }

    private MockHttpServletRequestBuilder request(String name) {
        return post("/copies/42/loans").contentType("application/json")
                .content("{\"borrower\":\"" + name + "\"}");
    }

    @Test
    void blankNameIsRejectedBeforeWriting() throws Exception {
        api.perform(request(" ")).andExpect(status().isBadRequest());
        assertTrue(copies.findById(42L).orElseThrow().isAvailable());
    }

    @Test
    void aSecondBorrowerGetsAConflict() throws Exception {
        api.perform(request("A")).andExpect(status().isCreated());
        api.perform(request("B")).andExpect(status().isConflict());
        assertEquals(1, loans.count());
    }

    @Test
    void failingTheInsertRestoresTheCopy() {
        // Deliberately bypass the HTTP validator to exercise rollback.
        assertThrows(DataIntegrityViolationException.class, () -> service.borrow(42L, null));
        assertTrue(copies.findById(42L).orElseThrow().isAvailable());
        assertEquals(0, loans.count());
    }

    @Test
    void onlyOneConcurrentRequestWins() throws Exception {
        var start = new CyclicBarrier(2);
        var workers = Executors.newFixedThreadPool(2);
        Callable<Integer> submit = () -> {
            start.await(5, TimeUnit.SECONDS);
            try {
                service.borrow(42L, Thread.currentThread().getName());
                return 1;
            } catch (LendingService.Unavailable expected) {
                return 0;
            }
        };
        try {
            var first = workers.submit(submit);
            var second = workers.submit(submit);
            assertEquals(1, first.get(10, TimeUnit.SECONDS) + second.get(10, TimeUnit.SECONDS));
            assertEquals(1, loans.count());
            assertFalse(copies.findById(42L).orElseThrow().isAvailable());
        } finally {
            workers.shutdownNow();
        }
    }
}
