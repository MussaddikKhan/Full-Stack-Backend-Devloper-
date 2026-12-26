export default {
  id: "mvc-pipeline",
  topic: "spring",
  group: "Spring MVC",
  name: "DispatcherServlet & routing",
  title: "Where did my request stop before the breakpoint?",
  lab: "WebTest#requestMapping",
  drills: [
    {
      id: "mvc-pipeline-1",
      section: "DispatcherServlet & routing",
      title: "How are @RequestParam and @PathVariable different?",
      answer:
        "A path variable is captured by a route pattern such as /copies/{id}. A request parameter can supply a filter such as available=true in the query string.",
      followUp: "Where does JSON usually go?",
      reply:
        "Use @RequestBody and a message converter for a JSON representation.",
    },
    {
      id: "mvc-pipeline-2",
      section: "DispatcherServlet & routing",
      title: "When would a route produce 404 instead of 400 for abc?",
      answer:
        "A stricter route pattern that accepts digits only can prevent any match. With the broad pattern here, the route matches and conversion fails later.",
      followUp: "What should a test assert besides status?",
      reply:
        "Check whether the service was called. That identifies which layer rejected the request.",
      scenario: true,
    },
    {
      id: "mvc-pipeline-3",
      section: "DispatcherServlet & routing",
      title: "What does DispatcherServlet delegate to a handler adapter?",
      answer:
        "It relies on an adapter to invoke the chosen handler, including resolving its arguments and handling the returned value.",
      followUp: "Does every servlet filter belong to MVC?",
      reply: "No. Servlet filters can act on a request before MVC is involved.",
    },
  ],
  related: ["request", "filter"],
  check: [
    "The test sends two GETs for 42 and abc, then a POST for 42. How many times does show() begin?",
    1,
    ["Zero", "The numeric GET succeeds."],
    ["Once", "Only the first request matches and converts successfully."],
    ["Three times", "Mapping and conversion can both stop execution earlier."],
  ],
  body: `A teammate says the copy endpoint is down. One request works, another returns 400 and a third gets 405. Your breakpoint inside the method fires only once. Follow the path from the HTTP request to the first Java statement you wrote.

## Separate finding a method from calling it

The servlet container accepts an HTTP request. Servlet filters can examine it before MVC receives it. Spring Security often runs here. A filter can end the request early. If it continues, MVC's \`DispatcherServlet\` coordinates finding and invoking a handler.

~~~sequence
Find handler|GET + path|Handler mappings consider the HTTP method, route pattern and other mapping conditions.
Build arguments|42 → long|A handler adapter resolves method parameters. Path variables must be converted before the Java method can run.
Write response|View → JSON|The return value becomes a response body through an appropriate message converter.
~~~

## Inspect the input contract

~~~java
@GetMapping(value = "/copies/{id}", produces = "application/json")
View show(@PathVariable("id") long id) {
    calls.incrementAndGet();
    if (id != 42) throw new UnknownCopy();
    return new View(id, true);
}
~~~

A GET for \`/copies/42\` matches and 42 fits a long. A GET for \`/copies/abc\` still fits this path pattern. Conversion fails before the counter increments. A POST to the same path has no matching method in this fixture. The result is 405. All three requests together increment the counter only once.

Here \`View\` is our record containing an ID and a boolean, not a page template. \`@RestController\` enables response-body handling. A plain \`@Controller\` returning a String can instead select a view name unless response-body semantics are requested.

## Pick a useful place to debug

A servlet filter wraps the request at the servlet boundary. An MVC interceptor can inspect the selected handler before invocation. A controller advice can translate supported MVC exceptions into a response. These are different points in the chain. A security failure in a filter may happen before any controller advice has a chance to act.

> Breakpoint nahi laga toh request gayab nahi hui. Ho sakta hai Spring method choose kar chuka ho aur argument convert karte waqt hi ruk gaya ho.

## Reproduce it without opening a port

The web lab constructs MockMvc around a small read-only fixture. It exercises MVC conversion and mapping without starting the running loan API. The URL in this test belongs to the fixture. Use the later checkout workshop for a live POST endpoint. If this test passes but a deployed call fails, compare filters, context path, headers and the actual deployed route.`,
};
