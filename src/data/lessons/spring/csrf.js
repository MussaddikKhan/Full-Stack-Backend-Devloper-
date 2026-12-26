export default {
  id: "csrf",
  topic: "spring",
  group: "Spring Security",
  name: "Sessions, cookies & CSRF",
  title: "Why does a signed-in POST fail when a GET works?",
  lab: "SecurityTest#browserWrite",
  drills: [
    {
      id: "csrf-1",
      section: "Sessions, cookies & CSRF",
      title: "Are session cookies and CSRF tokens interchangeable?",
      answer:
        "No. A browser can send a session cookie automatically. The server uses it to look up Meera’s session. For a protected POST, our form must also send the current CSRF token. A missing token gives Meera a 403 even while she is signed in.",
      followUp: "Does the CSRF token grant the staff role?",
      reply: "No. It cannot give the caller privileges they lack.",
    },
    {
      id: "csrf-2",
      section: "Sessions, cookies & CSRF",
      title: "Why can a stateless API still need a CSRF review?",
      answer:
        "A server may keep no login session while a browser still supplies credentials automatically, for example through a cookie. Credential transport matters.",
      followUp: "Does choosing JWT settle that decision?",
      reply: "No. A token format does not determine how the browser sends it.",
      scenario: true,
    },
    {
      id: "csrf-3",
      section: "Sessions, cookies & CSRF",
      title: "Does a successful GET prove a POST should succeed?",
      answer:
        "No. They can have different permissions, CSRF requirements, input validation and business rules.",
      followUp: "What is a useful comparison?",
      reply:
        "Keep the user and route fixed, then vary one required piece of evidence at a time in a controlled test.",
    },
    {
      id: "csrf-4",
      title: "How do I tell an expired login from a missing CSRF token?",
      answer:
        "Compare the active security context, the request method and the failure category. The configured CSRF filter may reject a request before the authorization layer responds.",
      followUp: "Can I infer the exact filter from a 403 alone?",
      reply:
        "No. Reproduce the request in a test with controlled identity and CSRF evidence, then inspect which condition changes the outcome.",
      section: "Sessions, cookies & CSRF",
      scenario: true,
    },
  ],
  related: [],
  check: [
    "Both renewal requests identify Meera. What changes on the successful one?",
    1,
    ["The member becomes a staff user", "Both use Meera."],
    [
      "The form supplies a valid CSRF token",
      "The filter can accept the protected write.",
    ],
    ["The endpoint changes to GET", "Both calls remain POST."],
  ],
  body: `A logged-in reader can view the catalog. Clicking Renew sends a POST and returns 403. The same member has permission. What could be missing from the request if the server already knows who sent it?

## Start with the browser's behavior

A server can keep authentication in a session. The browser may automatically attach a matching session cookie to later requests, subject to its cookie policies. That convenience means credentials alone may accompany a request the user did not intend to initiate. Cross-site request forgery, or CSRF, is the risk of an unwanted action using automatically supplied credentials.

~~~sequence
Login|Session|The application can store authentication in a server-side session. The browser holds a session identifier.
Renew|POST|The browser sends a write. A protected flow also supplies the expected CSRF token through a supported form field or header.
Check|Allow or deny|The CSRF filter checks the submitted token against the expected token before the operation proceeds. Authentication and authorization still matter.
~~~

## Two envelopes arrive with Meera's name on them

Meera signs in. The server keeps her login information in a session and gives the browser a session cookie. Think of it as a reference number. On later requests the browser can send it automatically when the cookie rules allow.

When Meera opens the renewal form, the application also makes a CSRF token available to the form. On submission the form sends that value back in a field or a header. The server checks whether it corresponds to the value it expects.

| Request to our protected renewal route | Session identifies Meera | Valid CSRF token supplied | Result assuming permission |
| --- | --- | --- | --- |
| Original form submitted correctly | Yes | Yes | Renewal can proceed |
| Form lost its hidden field in a redesign | Yes | No | Refused |
| Form left open across a session change | New session | Old token no longer valid | Refused |

A browser can sometimes attach login information even to a request initiated elsewhere. A different site ordinarily cannot read the protected form's token. That is why requiring a valid token supplied with the action adds protection. It does not prove that a human read every word or meant to click a button.

## Compare requests that differ by one thing

~~~java
api.perform(post("/renew").with(user("meera")))
   .andExpect(status().isForbidden());
api.perform(post("/renew").with(user("meera")).with(csrf()))
   .andExpect(status().isOk());
~~~

The helper \`user()\` supplies the same signed-in identity twice. \`csrf()\` adds valid test evidence. The first request stops at the CSRF filter before our renewal method runs. In the second request the controller can read the name Meera from Authentication. This lab isolates filter behavior. It does not simulate a real browser login.

## Why the catalog link still works

Opening the catalog uses GET. Spring Security's usual CSRF policy leaves safe methods such as GET alone. Renewal changes the due date, so it belongs on a state-changing method such as POST. The fact that the catalog opened tells us very little about whether the renewal form includes the right field.

What if we change renewal to GET because that appears to fix the screen? A browser, link preview or crawler might follow a link simply to display it. Following a link should not extend a loan or transfer money. Keep the operation on the correct method and repair the missing protection in the form.

## Decide which credentials travel automatically

A typical session cookie needs CSRF protection on state-changing requests. Moving a JWT into a cookie can leave that concern intact. A client that explicitly adds a bearer token in an Authorization header has a different delivery model. Review every accepted authentication path, including browser-managed credentials, before deciding the CSRF policy.

Secure and HttpOnly flags help with transport and script access to cookies. SameSite can reduce cross-site cookie sending. Each addresses a different aspect of the threat. Keep GET requests safe to repeat and free of intended state changes.

> Login se server ko pata hai user kaun hai. Abhi wale POST ko allow karna hai ya nahi, uske liye aur checks bhi ho sakte hain.

## Debug a 403 without switching off protection

Check the HTTP method, whether the session expired and whether the frontend includes the expected current token. Compare the same authenticated test with and without valid CSRF evidence. Check that a rejected operation leaves the renewal unchanged. If a fresh session fixes the issue, investigate token refresh around authentication or logout. Never print actual tokens to logs.`,
};
