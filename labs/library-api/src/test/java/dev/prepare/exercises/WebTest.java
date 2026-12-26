package dev.prepare.exercises;

import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.http.HttpStatus.NOT_FOUND;

class WebTest {
    static class UnknownCopy extends RuntimeException {}

    @RestController
    static class CopiesApi {
        record View(long id, boolean available) {}
        final AtomicInteger calls = new AtomicInteger();

        @GetMapping(value = "/copies/{id}", produces = "application/json")
        View show(@PathVariable("id") long id) {
            calls.incrementAndGet();
            if (id != 42) throw new UnknownCopy();
            return new View(id, true);
        }
    }

    @RestControllerAdvice
    static class Errors {
        @ExceptionHandler(UnknownCopy.class)
        ProblemDetail missing() {
            return ProblemDetail.forStatusAndDetail(NOT_FOUND, "Unknown copy");
        }
    }

    private final CopiesApi controller = new CopiesApi();
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(controller)
            .setControllerAdvice(new Errors()).build();

    @Test
    void requestMapping() throws Exception {
        mvc.perform(get("/copies/42"))
           .andExpect(status().isOk()).andExpect(jsonPath("$.available").value(true));
        mvc.perform(get("/copies/abc")).andExpect(status().isBadRequest());
        mvc.perform(post("/copies/42")).andExpect(status().isMethodNotAllowed());
        assertEquals(1, controller.calls.get());
    }

    @Test
    void errorContract() throws Exception {
        mvc.perform(get("/copies/99"))
           .andExpect(status().isNotFound())
           .andExpect(jsonPath("$.status").value(404))
           .andExpect(jsonPath("$.detail").value("Unknown copy"));
    }

    @Test
    void responseType() throws Exception {
        mvc.perform(get("/copies/42").accept("application/xml"))
           .andExpect(status().isNotAcceptable());
        assertEquals(0, controller.calls.get());
    }
}
