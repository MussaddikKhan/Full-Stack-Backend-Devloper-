export default {
  id: "advice",
  topic: "spring",
  group: "Spring MVC",
  name: "Exception handling & ProblemDetail",
  title: "A book is missing. What should the client receive?",
  lab: "WebTest#errorContract",
  drills: [
    {
      id: "advice-1",
      section: "Exception handling & ProblemDetail",
      title: "Where should business validation happen?",
      answer:
        "Validate request shape at the web boundary. Rules depending on current data, such as whether a copy can still be borrowed, belong in the operation that reads or changes that data.",
      followUp: "Why repeat a check at the database?",
      reply:
        "State can change between a web check and the final write. A conditional update can enforce the rule at the write.",
    },
    {
      id: "advice-2",
      section: "Exception handling & ProblemDetail",
      title: "Why is mapping every exception to 400 harmful?",
      answer:
        "A database outage becomes a supposed client mistake. A caller may waste time changing a valid request and monitoring may miss a server fault.",
      followUp: "What should unexpected failures return?",
      reply:
        "Use an appropriate server error with a safe message and record the cause internally.",
      scenario: true,
    },
    {
      id: "advice-3",
      section: "Exception handling & ProblemDetail",
      title: "Can a controller have its own exception handler?",
      answer:
        "Yes. MVC can use a controller-local matching handler before shared advice. Keep shared mappings consistent across endpoints.",
      followUp: "How do I confirm which mapping ran?",
      reply:
        "Use a web test that checks the exact response contract and verify that the advice is included in the test context.",
    },
  ],
  related: ["validation"],
  check: [
    "The ID is numeric but there is no such copy in the fixture. Which component builds the 404 body?",
    0,
    [
      "The exception advice",
      "It handles UnknownCopy and returns a problem document.",
    ],
    ["The long converter", "Conversion succeeded."],
    ["The JSON parser", "The request body is empty."],
  ],
  body: `An API returns HTTP 200 with the text “Error” when a copy is missing. A client treats it as success and tries to parse a book. Another client searches the English message for a word. Both are fragile. Give clients a status and a predictable error shape.

## Follow one missing copy

~~~sequence
Valid request|GET /copies/99|The route matches and 99 converts to a number. The controller can run.
Domain decision|UnknownCopy|The example only knows copy 42. It signals a specific exception for a missing record.
Error mapping|404|The advice translates the failure to HTTP. The response contains a status and safe detail.
~~~

A missing record and a malformed ID stop at different layers. A missing copy normally gives 404 here. Invalid numeric text gives 400. A copy that exists but is already on loan may give 409. One catch-all response would hide those distinctions.

## Write a specific handler

~~~java
@RestControllerAdvice
static class Errors {
    @ExceptionHandler(UnknownCopy.class)
    ProblemDetail missing() {
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.NOT_FOUND, "Unknown copy");
    }
}
~~~

\`@RestControllerAdvice\` lets controllers share response mappings. \`@ExceptionHandler\` selects a failure type. \`ProblemDetail\` is Spring's representation of a standard HTTP problem document. The status in that object can set the HTTP status too. The lab verifies both values and the detail with JSON path assertions.

## Keep failure information useful

For a form submission, give a stable field name and a short rule, such as borrower must contain text. Use a distinct application code when clients need a stable decision beyond the HTTP status. Keep stack traces, internal SQL, credentials and personal records out of the response. A correlation ID can connect the response with restricted internal logs.

> Client ko itna batao ki woh agla step le sake. Developer ko root cause logs mein milna chahiye. Dono ko same exception ka pura text bhejne ki zarurat nahi hai.

## Debug an error that escaped the advice

If the expected JSON never appears, confirm the advice is registered, the thrown exception type matches and the request entered MVC. A filter may have returned a security response already. If the service swallowed the exception and returned null, no exception mapping can restore the original cause. Test the failure with a real MVC request and inspect status, content type and body together.`,
};
