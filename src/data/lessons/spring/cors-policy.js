export default {
  id: "cors-policy",
  topic: "spring",
  group: "Spring Security",
  name: "CORS & browser preflight",
  title: "Why does a request work in a terminal but fail in the browser?",
  lab: "SecurityTest#preflight",
  drills: [
    {
      id: "cors-policy-1",
      section: "CORS & browser preflight",
      title: "Can an API depend on CORS to restrict non-browser clients?",
      answer:
        "No. A non-browser caller is not bound by a browser's script access rules. Protect the resource with authentication and authorization.",
      followUp: "What role does the browser play?",
      reply:
        "It enforces whether the requesting script can use the cross-origin response.",
    },
    {
      id: "cors-policy-2",
      section: "CORS & browser preflight",
      title: "Why would a preflight fail before the controller runs?",
      answer:
        "A gateway or security chain may reject OPTIONS before the configured CORS processor handles it. The requested method or headers may also be absent from policy.",
      followUp: "Which details should I compare?",
      reply:
        "Check Origin, Access-Control-Request-Method, requested headers and the response allow headers.",
      scenario: true,
    },
    {
      id: "cors-policy-3",
      section: "CORS & browser preflight",
      title: "Does every cross-origin GET send a preflight?",
      answer:
        "No. The method and headers determine whether a preflight is needed. Some requests are sent directly and the response is still subject to CORS.",
      followUp: "Can an Authorization header affect that?",
      reply:
        "Yes. A cross-origin script request with an Authorization header ordinarily needs preflight.",
    },
  ],
  related: ["cors"],
  check: [
    "Preflight succeeds. Does that prove the renewal will be allowed?",
    2,
    [
      "Yes, it proves identity",
      "Preflight answers a cross-origin policy question.",
    ],
    [
      "Yes, it replaces the CSRF check",
      "The actual write still has its own protections.",
    ],
    [
      "No, the actual operation has separate checks",
      "Authentication, authorization and other rules can still reject it.",
    ],
  ],
  body: `Your frontend runs on a different port from the API. A terminal client receives a normal reply, but the browser blocks the frontend from reading it. Before editing the controller, open the browser network panel and look for an OPTIONS request.

## Decide whether the origins differ

An origin includes the scheme, host and port. Changing a path alone keeps the origin. Changing the port can create a different origin even on the same computer. Cross-Origin Resource Sharing, or CORS, is the protocol browsers use to decide when a script can access a cross-origin response.

~~~sequence
Browser|OPTIONS|For a request needing preflight the browser describes the origin and intended method, and sometimes requested headers.
Server|Policy|The CORS processor checks the route’s configured origins, methods and headers. An allowed response identifies the permitted origin.
Browser|Actual call|If preflight succeeds the browser can proceed. Credentials, CSRF and authorization still apply to the real request.
~~~

Some cross-origin requests do not require preflight. A browser can send such a request yet refuse to expose its response to a script. This is one reason a CORS rule cannot replace CSRF protection.

## Read the allowlist in the test

~~~java
registry.addMapping("/renew")
        .allowedOrigins("https://library.example")
        .allowedMethods("POST");
~~~

The example enables the Spring Security integration with the MVC CORS configuration. An OPTIONS request advertises the intended POST. It need not carry a logged-in user's session. CORS processing must happen early enough to handle preflight before ordinary authentication rejects it.

## Inspect headers as well as status

The lab sends one allowed origin and one different origin. In this configuration the permitted preflight receives 200 and an \`Access-Control-Allow-Origin\` header with the allowed origin. The other receives 403 without an allow header. The status alone cannot tell the browser which origin was approved.

> Terminal se request chalna achha clue hai. Ab browser mein dekho actual POST gaya tha ya usse pehle OPTIONS par hi baat ruk gayi.

For credentialed browser requests, allow only the specific trusted origins that need them and configure both server and client credential handling. The example demonstrates a preflight policy. It does not enable cross-origin cookie sharing.

## Diagnose a production-only mismatch

Compare the exact scheme, hostname and port used by the deployed UI. Check that the gateway forwards the necessary headers and handles OPTIONS consistently with the application. Then inspect the actual request separately. If preflight succeeds but POST returns 403, examine the identity, CSRF evidence and operation policy. Expanding access to every origin is a poor substitute for locating the mismatch.`,
};
