export default {
  id: "http-contract",
  topic: "spring",
  group: "Spring MVC",
  name: "Content negotiation & API errors",
  title: "How can a valid book ID still produce 406?",
  lab: "WebTest#responseType",
  drills: [
    {
      id: "http-contract-1",
      section: "Content negotiation & API errors",
      title: "Can a JSON response still cause a client-side failure?",
      answer:
        "Yes. The content type can be correct while the fields violate the agreed schema. A missing required field can break deserialization.",
      followUp: "How do you detect this before release?",
      reply:
        "Run a consumer-facing contract test against representative successes and errors.",
    },
    {
      id: "http-contract-2",
      section: "Content negotiation & API errors",
      title: "Why did sending a JSON string with a text/plain header fail?",
      answer:
        "The converter selection uses the declared media type and the target parameter. A JSON-only handler need not read plain text as JSON.",
      followUp: "What should the caller fix?",
      reply:
        "Send the actual JSON bytes with the agreed Content-Type. Do not relax every server mapping to accept arbitrary input.",
      scenario: true,
    },
    {
      id: "http-contract-3",
      section: "Content negotiation & API errors",
      title: "What is the difference between consumes and produces?",
      answer:
        "Consumes restricts the request body formats the handler accepts. Produces restricts the representations it offers to the caller.",
      followUp: "Which one is involved in this GET test?",
      reply: "Produces conflicts with the Accept header.",
    },
  ],
  related: ["binding", "versions", "etag"],
  check: [
    "The handler only produces JSON. The caller accepts only XML. Which response does this test expect?",
    2,
    ["400", "There is no malformed input in the example."],
    ["415", "That concerns the submitted body format."],
    ["406", "The requested response representation is unavailable."],
  ],
  body: `An integration partner requests copy 42. Your client shows JSON. Their client shows **406 Not Acceptable**. The database contains the same book for both of you. Compare the HTTP headers before rewriting the query.

## Two headers point in opposite directions

\`Content-Type\` tells the recipient how to interpret the body that was sent. \`Accept\` tells the server what representations the caller can receive. A GET with no request body can still ask for a specific response format.

~~~sequence
Client|Accept XML|The caller asks for application/xml. This request does not need to send any XML.
Mapping|Produces JSON|The fixture explicitly offers application/json. Its mapping cannot satisfy the requested format.
Response|406|There is no compatible response representation. In this example the controller counter remains zero.
~~~

## Read a failing request

~~~java
mvc.perform(get("/copies/42").accept("application/xml"))
   .andExpect(status().isNotAcceptable());
~~~

Change the header to \`application/json\` and assert OK instead. The converter can now serialize the returned record. A server could support several formats with suitable converters and mappings. Installing another converter alone cannot override a route that deliberately declares only JSON.

## Recognize three other failures

| Observation | Likely cause in a JSON API | First check |
| --- | --- | --- |
| 415 on POST | Unsupported input format | Content-Type and consumes |
| 400 on POST | Unreadable JSON or invalid data | Raw body structure, types and validation |
| 409 after a valid POST | Domain conflict such as a claimed copy | Business state at transaction time |

If you replace an API field from a number with an object, a client may break even with 200 OK. Version a genuinely incompatible contract, document migration and keep contract tests for both supported shapes. Additive optional fields are often easier to roll out.

> Client kya bhej raha hai aur client ko jawab kis format mein chahiye, ye do alag questions hain. Pehla Content-Type se aur doosra Accept se samjho.

## Keep representation and freshness separate

A client that already has JSON might send \`If-None-Match\` with its saved ETag. For an unchanged representation the server can return 304 on a conditional GET. For writes, \`If-Match\` can reject stale changes with 412. A validator must describe the specific representation and be checked safely when applying a write. Content negotiation alone cannot prevent two users overwriting each other.`,
};
