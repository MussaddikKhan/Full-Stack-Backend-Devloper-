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
    "The handler only produces JSON. The caller accepts only XML. What status should this caller expect?",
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

## Put the two conversations side by side

The library offers a JSON description of a copy. Compare the first two lines sent by each client.

~~~text
GET /copies/42 HTTP/1.1
Accept: application/json
~~~

~~~text
GET /copies/42 HTTP/1.1
Accept: application/xml
~~~

There is no request body in either example. The server has been asked to **send back** different formats. If the route declares that it can only produce JSON, there is nothing it offers that the second client has agreed to read. That is what 406 means here. The application might even reject this request before looking up the copy.

Now a client says \`Accept: application/xml, application/json\`. It can read either format. Our JSON response is acceptable again. With \`Accept: */*\` the client is saying it can accept any media type. That may explain why a simple command-line request appears to work when the partner's application fails.

## What does the route promise?

~~~java
@GetMapping(value = "/copies/{id}", produces = "application/json")
~~~

The word \`produces\` limits what this method offers. Asking for JSON now gives the server a format it can supply. A message converter is the component that turns the Java response record into that JSON. A server could support several formats with suitable converters and mappings. Installing another converter alone cannot override a route that deliberately declares only JSON.

## Recognize three other failures

| Observation | Likely cause in a JSON API | First check |
| --- | --- | --- |
| 415 on POST | Unsupported input format | Content-Type and consumes |
| 400 on POST | Unreadable JSON or invalid data | Raw body structure, types and validation |
| 409 after a valid POST | Domain conflict such as a claimed copy | Business state at transaction time |

If you replace an API field from a number with an object, a client may break even with 200 OK. Version a genuinely incompatible contract, document migration and keep contract tests for both supported shapes. Additive optional fields are often easier to roll out.

> Client kya bhej raha hai aur client ko jawab kis format mein chahiye, ye do alag questions hain. Pehla Content-Type se aur doosra Accept se samjho.

## A perfectly good JSON body can still get 415

A partner sends the bytes for \`{"copyId":42}\` but labels them \`Content-Type: text/plain\`. Our loan route accepts only JSON requests. From the partner's point of view the bytes look exactly right. From the server's point of view the sender has declared a different kind of message.

Correct the label to \`application/json\`. If a closing brace is missing, the same route can now return 400. We made progress. The server agreed to read JSON and discovered it could not parse this particular document. Changing \`Accept\` alone would have addressed neither problem.

One useful interview answer is “I would capture the actual method, path, request headers and a safe example body, then compare those with what the route consumes and produces.” A screenshot of the response status leaves out half the conversation.

## Keep representation and freshness separate

A client that already has JSON might send \`If-None-Match\` with its saved ETag. For an unchanged representation the server can return 304 on a conditional GET. For writes, \`If-Match\` can reject stale changes with 412. A validator must describe the specific representation and be checked safely when applying a write. Content negotiation alone cannot prevent two users overwriting each other.

Imagine a catalog entry tagged \`"v4"\`. Your phone has that entry already and asks whether it changed. A 304 lets the phone reuse its copy. Later you submit an edit based on version 4, but someone else has saved version 5. A conditional write can now get 412. Show the latest entry and let the user decide how to combine the edits. Repeating the old write without its condition could erase someone else's work.`,
};
