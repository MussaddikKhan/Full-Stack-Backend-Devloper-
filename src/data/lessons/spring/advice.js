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
    "The ID is numeric but the library has no such copy. Which component builds the 404 body?",
    0,
    [
      "The exception advice",
      "It handles UnknownCopy and returns a problem document.",
    ],
    ["The long converter", "Conversion succeeded."],
    ["The JSON parser", "The request body is empty."],
  ],
  body: `A student scans a barcode. The app shows a green tick and then crashes because there is no book title to display. The server replied with HTTP 200 and a body containing the word “Error”. How could both teams have avoided this?

## Design the student's next action first

Ask what the app should do when it cannot complete checkout. “Show an error” leaves the most important decision unanswered.

| What actually happened | What the reader can do | Response in this design |
| --- | --- | --- |
| The scanner sent letters where digits were expected | Scan again | 400 |
| The library has no copy with that number | Ask the librarian to check the sticker | 404 |
| Another reader just borrowed that copy | Choose another copy | 409 |
| The library database is temporarily unavailable | Keep the form and try later when safe | 503 |

If every failure comes back as “Unknown copy”, the fourth student may ask a librarian to replace a perfectly good sticker. HTTP status is the first clue for a client. A stable reason in the response can tell it which action to offer.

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

\`@RestControllerAdvice\` lets controllers share response mappings. \`@ExceptionHandler\` selects a failure type. \`ProblemDetail\` is Spring's representation of a standard HTTP problem document. The status in that object can set the HTTP status too. This lets a client check the status before deciding whether to read a book or an error.

## What actually travels over the wire?

Here is one possible response from an API that adds a stable application code to its problem document. The small handler above sets the status and detail. The extra \`code\` field is a design choice you would add explicitly.

~~~text
HTTP/1.1 404 Not Found
Content-Type: application/problem+json

{
  "title": "Not Found",
  "status": 404,
  "detail": "No library copy matches this barcode.",
  "code": "COPY_NOT_FOUND"
}
~~~

The phone can branch on \`COPY_NOT_FOUND\` and display its own Hindi or English message. A wording correction no longer breaks its decision. The status line is what ordinary HTTP software sees. Putting 404 inside an otherwise successful 200 response would leave the original bug in place.

Why let the service throw a specific exception? A checkout controller can translate the missing copy into an HTTP response. A bulk import can instead record “unknown barcode on line 19” and continue with the next line. The same business fact has two useful presentations.

## Keep failure information useful

For a form submission, give a stable field name and a short rule, such as borrower must contain text. Use a distinct application code when clients need a stable decision beyond the HTTP status. Keep stack traces, internal SQL, credentials and personal records out of the response. A correlation ID can connect the response with restricted internal logs.

> Client ko itna batao ki woh agla step le sake. Developer ko root cause logs mein milna chahiye. Dono ko same exception ka pura text bhejne ki zarurat nahi hai.

## Debug an error that escaped the advice

If the expected JSON never appears, confirm the advice is registered, the thrown exception type matches and the request entered MVC. A filter may have returned a security response already. If the service swallowed the exception and returned null, no exception mapping can restore the original cause. Test the failure with a real MVC request and inspect status, content type and body together.

Consider this tempting shortcut. The repository throws because its connection timed out. The service catches every exception and returns an empty Optional. The controller now sends 404. We destroyed the distinction between **looked successfully and found nothing** and **could not look**. Represent absence only when the lookup actually completed. Let an infrastructure failure take its own path.`,
};
