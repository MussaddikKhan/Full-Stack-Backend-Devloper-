export default {
  topic: "spring",
  id: "http",
  name: "REST & validation",
  title: "Follow a request through Spring MVC",
  related: [
    "request",
    "rest",
    "methods",
    "validation",
    "binding",
    "filter",
    "versions",
    "etag",
  ],
  drills: [
    {
      id: "http-1",
      section: "REST & validation",
      title: "When is a path variable clearer than a request parameter?",
      answer:
        "Use a path segment to identify a resource such as /loans/42. Use query parameters for options such as status and page size.",
      followUp: "Where should a new loan’s data go?",
      reply:
        "In a request body with an explicit input contract so validation and allowed fields are visible.",
    },
    {
      id: "http-2",
      section: "REST & validation",
      scenario: true,
      title: "A client sends valid JSON but gets a 415. What do you inspect?",
      answer:
        "The endpoint’s consumes rule, Content-Type header and registered message converters. Correct text with the wrong media type can fail before binding.",
      followUp: "What is a 406?",
      reply:
        "The server cannot produce a representation acceptable under the requested Accept header.",
    },
    {
      id: "http-3",
      section: "REST & validation",
      title: "Why return a DTO instead of a JPA entity?",
      answer:
        "A response DTO exposes deliberate fields and avoids serializing persistence relationships by accident. It also gives the public contract its own lifecycle.",
      followUp: "What if the UI needs additional details?",
      reply:
        "Add a compatible field or focused detail projection. Verify that the fetch plan does not introduce hidden queries.",
    },
  ],
  body: `A student taps Borrow. The phone knows a copy ID, the server knows the signed-in student and the database knows whether the copy is available. We need one contract connecting all three.

## Agree on the HTTP exchange

~~~text
POST /loans
Content-Type: application/json

{"copyId": 42}
~~~

POST asks the server to create a loan. The student identity comes from a verified login. Accepting a student ID straight from the request and trusting it would let someone borrow on another account. We want 201 Created with a link to the new resource on success.

## Bind the request

~~~java
record BorrowInput(@NotNull @Positive Long copyId) {}
record LoanView(long id, long copyId) {}

@RestController
class LoanController {
    private final LoanService loans;
    LoanController(LoanService loans) { this.loans = loans; }

    @PostMapping("/loans")
    ResponseEntity<LoanView> borrow(
            @Valid @RequestBody BorrowInput input,
            Principal principal) {
        LoanView loan = loans.borrow(principal.getName(), input.copyId());
        return ResponseEntity
            .created(URI.create("/loans/" + loan.id()))
            .body(loan);
    }
}
~~~

This excerpt assumes an authenticated route, a registered LoanService, Spring MVC and a Bean Validation implementation. In Boot 3 the constraints come from jakarta.validation. The input record is a **DTO**, a small object representing what travels across the HTTP boundary.

A servlet container accepts the request. Filters handle cross-cutting work such as authentication. Spring MVC’s DispatcherServlet finds the mapped handler. A message converter, usually backed by Jackson for JSON, creates BorrowInput. Validation runs before the controller body receives a valid argument.

## Keep business rules in one place

A missing copy ID fails the shape check. A positive ID for a copy already on loan passes that check, but fails the borrowing rule. The service must check and update availability together. Otherwise two valid requests could claim the same book.

| Situation | Response | Reason |
| --- | --- | --- |
| Missing or invalid ID | 400 | Caller can correct the request |
| No authenticated caller | 401 | Sign in |
| Known caller lacks permission | 403 | The operation is forbidden |
| Unknown visible copy | 404 | Resource was not found |
| Copy already on loan | 409 | Request conflicts with current state |

Map domain errors to consistent responses in \`@RestControllerAdvice\`. Include a safe error code and request identifier. Keep database messages and stack traces out of the client response.

> Validation batata hai input ka format sahi hai ya nahi. Service batati hai ki is student ko abhi ye book mil sakti hai ya nahi.

## Test the boundary

In MockMvc, submit malformed JSON, then a valid body with a negative ID, then a valid positive ID. Check status and response fields. For invalid input verify the service was never called. A mocked service cannot prove two transactions behave correctly. We will test that separately with a real database.`,
};
