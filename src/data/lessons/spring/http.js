export default {
  lab: "LoanTest#blankNameIsRejectedBeforeWriting",
  group: "Spring MVC",
  topic: "spring",
  id: "http",
  name: "REST & validation",
  title: "Follow a request through Spring MVC",
  related: ["rest", "methods"],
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

## Where does copy 42 go?

HTTP is the language the phone and server use to exchange a request and a reply. The phone sends a method, an address and sometimes a body. The server replies with a status code and often some data. For a loan, the phone needs a reliable way to tell whether it should show a receipt.

~~~sequence
Phone|POST /loans|POST asks the server to process a new loan. A small JSON document in the body carries the number 42.
Controller|copyId = 42|Spring matches the route and turns the body into a Java object. Input validation can reject a missing or invalid number here.
Service|201 or 409|The service checks the shared copy. The web layer turns a successful creation into 201 or an availability conflict into 409.
~~~

A positive number can pass validation even if another student took the copy a second ago. The controller can check the **shape** of the request. The decision about this copy must use current information where the loan is recorded.

## Agree on the HTTP exchange

~~~text
POST /loans
Content-Type: application/json

{"copyId": 42}
~~~

POST asks the server to create a loan. The student identity comes from a verified login. Accepting a student ID straight from the request and trusting it would let someone borrow on another account. We want 201 Created with a link to the new resource on success.

## Where should each piece of information travel?

The same number can mean three different things in an API. Read these requests aloud.

| Request | Meaning of 42 | Where Spring can read it |
| --- | --- | --- |
| GET /copies/42 | Give me that specific copy | \`@PathVariable\` |
| GET /loans?limit=42 | Show at most that many loans | \`@RequestParam\` |
| POST /loans with a body containing copyId 42 | Create a loan using this copy | \`@RequestBody\` |

A URL alone does not tell Spring whether 42 is a customer, a limit or a copy. The route and your method signature establish that agreement. For this design the login supplies **who**, and the body supplies **which copy**.

You may also see \`POST /copies/42/loans\`. That is the form used by the later local workshop. The copy ID moves into the path and the workshop uses a dummy borrower in the body. The two endpoint designs illustrate the same lending rule. Sending a body designed for one to the other would be a contract mistake.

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

~~~unpack
LoanView loan = loans.borrow(principal.getName(), input.copyId());
loans.borrow|Service method|Ask the lending service to decide whether the checkout can succeed.
principal.getName()|Identity|Read the signed-in name supplied by the web security layer.
input.copyId()|Record accessor|Take the requested copy number from the converted and validated body.
~~~

## Read the return statement from the inside out

Suppose the loan service returns \`new LoanView(101, 42)\`. We now have two IDs. The library owned copy 42 before anyone borrowed it. Loan 101 exists only because this call succeeded.

~~~text
HTTP/1.1 201 Created
Location: /loans/101
Content-Type: application/json

{"id":101,"copyId":42}
~~~

The \`Location\` header points to the **new loan**. If it pointed to \`/copies/42\`, the app following it would see information about the book. It would still lack the receipt it needs to show the student. When this book is returned and borrowed again, copy 42 stays copy 42 but the next loan gets its own ID.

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

## Find the first layer that could reject the request

Imagine the phone shows a 400 response and the first breakpoint inside \`borrow()\` never fires. The request could have reached the server perfectly well. Spring has to turn the body into a BorrowInput and validate it **before** calling your method.

Assume the user is signed in and allowed to borrow. Change only the body. Where would each request stop?

| Body | First decision | Should the loan service run? |
| --- | --- | --- |
| \`{"copyId":}\` | Invalid JSON cannot be read | No |
| \`{"copyId":-1}\` | The number is readable but fails the positive-ID rule | No |
| \`{"copyId":42}\` | Valid input. Check availability | Yes |

There is a fourth useful body, \`{}\`. It is valid JSON. With a boxed Long, a missing value can reach validation as null. The positive-number constraint alone allows null. The \`@NotNull\` check closes that gap. A primitive long could instead start at zero and make an omitted value harder to distinguish from an explicit zero.

When someone asks why the controller needs both annotations, walk them through \`{}\` and \`{"copyId":-1}\`. Each violates a different part of the agreement.`,
};
