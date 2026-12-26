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
    "The caller sends two GETs for 42 and abc, then a POST for 42. How many times does show() begin?",
    1,
    ["Zero", "The numeric GET succeeds."],
    ["Once", "Only the first request matches and converts successfully."],
    ["Three times", "Mapping and conversion can both stop execution earlier."],
  ],
  body: `The librarian can open copy 42. A teammate pastes a different link and gets 400. A third person gets 405. You set a breakpoint on the first line of your method and it fires just once. Did the other requests even reach your application?

## Rebuild the route from the address bar

Read \`GET /copies/42?language=hi\` in three pieces. GET is the HTTP method. The path is \`/copies/42\`. The text after the question mark supplies a query parameter. The path chooses a copy and the extra parameter might tell an application which language to prefer.

Imagine a normal Java call, \`show(42L)\`. Your compiler checks that the argument fits the method. A browser sends text over the network. Nobody ran your Java compiler on the URL. Someone has to read the characters “42”, convert them into a Java long and supply that argument before \`show()\` can begin.

That is why two steps that look identical in a successful demo must be kept separate in your head. Spring can find exactly the right method and still be unable to call it.

## Separate finding a method from calling it

The servlet container accepts an HTTP request. Servlet filters can examine it before MVC receives it. Spring Security often runs here. A filter can check whether the caller has signed in, for example. A filter can end the request early. If it continues, MVC's \`DispatcherServlet\` coordinates finding and invoking a handler.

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

A GET for \`/copies/42\` matches and 42 fits a long. A GET for \`/copies/abc\` still fits this path pattern. Conversion fails before the counter increments. A POST to the same path has no matching method in this example. The result is 405. All three requests together increment the counter only once.

Here \`View\` is our record containing an ID and a boolean, not a page template. \`@RestController\` enables response-body handling. A plain \`@Controller\` returning a String can instead select a view name unless response-body semantics are requested.

## Compare two different ways to get a 404

Assume this small API has no other routes, permits these requests and maps UnknownCopy to 404. All the clients accept JSON.

| Request | Did \`show()\` run? | Why did it stop? |
| --- | --- | --- |
| GET /copy/42 | No | The path says copy instead of copies |
| GET /copies/abc | No | The selected argument cannot become a long |
| GET /copies/99 | Yes | 99 is a number, but the application has no such copy |
| GET /copies/42 | Yes | The application returns the view |
| POST /copies/42 | No | The path exists for GET in this example |

The first and third rows can both return 404. Only the third asks your business code about the copy. A database investigation for the first row would waste time. Look for the selected handler in the request trace, then for evidence that the service actually ran.

## Pick a useful place to debug

A servlet filter wraps the request at the servlet boundary. An MVC interceptor can inspect the selected handler before invocation. A controller advice can translate supported MVC exceptions into a response. These are different points in the chain. A security failure in a filter may happen before any controller advice has a chance to act.

> Breakpoint nahi laga toh request gayab nahi hui. Ho sakta hai Spring method choose kar chuka ho aur argument convert karte waqt hi ruk gaya ho.

## The request can fail on the way back

Suppose you see \`return new View(id, true)\` in the debugger, yet the phone gets an error. Your method returned a Java object. The browser still needs bytes. A converter must read the fields, produce JSON and write it to the response. If a getter unexpectedly loads data from a closed database session, this last step can fail after the controller returned.

A small response record with exactly the fields the screen needs makes this boundary visible. Fetch the fields while the required data is available. In the Hibernate chapters you will see why a relationship that looks like an ordinary list might still need the database.

## Which route are we reading?

Our example reads a copy at \`GET /copies/42\`. The checkout chapter creates a loan at \`POST /copies/42/loans\`. A POST request to the shorter address does neither job. When asking a teammate to reproduce a problem, include the method and the full path together. The optional local server implements the loan route. The read-only route is a separate teaching example.`,
};
