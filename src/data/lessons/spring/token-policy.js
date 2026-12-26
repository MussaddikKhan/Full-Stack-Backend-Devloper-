export default {
  id: "token-policy",
  topic: "spring",
  group: "Spring Security",
  name: "OAuth 2, OIDC & JWT claims",
  title: "A token is valid for payroll. Can the library accept it?",
  lab: "ClaimsTest#audienceAndExpiry",
  drills: [
    {
      id: "token-policy-1",
      section: "OAuth 2, OIDC & JWT claims",
      title: "Why separate issuer and audience validation?",
      answer:
        "The issuer identifies the trusted source. The audience identifies the intended recipient. One trusted issuer can serve multiple APIs.",
      followUp: "Does an audience match authorize every request?",
      reply:
        "No. Check the required scopes and the relationship to the requested resource.",
    },
    {
      id: "token-policy-2",
      section: "OAuth 2, OIDC & JWT claims",
      title:
        "Why did a test using a mocked JWT pass while real calls returned 401?",
      answer:
        "A mock can supply an identity directly and skip decoding. The real token might fail signature, time, issuer or audience validation.",
      followUp: "What test closes the gap?",
      reply:
        "Exercise the configured resource server with an authorized test issuer and valid and invalid test tokens, alongside focused policy tests.",
      scenario: true,
    },
    {
      id: "token-policy-3",
      section: "OAuth 2, OIDC & JWT claims",
      title:
        "How does an opaque token differ from a JWT for the resource server?",
      answer:
        "An opaque value has no locally useful claims for the application. An authorized server-side check can return the current token status and permissions.",
      followUp: "What trade-off does that introduce?",
      reply:
        "Online checks can reflect changes quickly but add latency and an availability dependency. Caching changes the freshness of decisions.",
    },
    {
      id: "token-policy-4",
      section: "OAuth 2, OIDC & JWT claims",
      title: "Can a frontend use an ID token as a general API credential?",
      answer:
        "An ID token is issued for the client to consume as part of authentication. The API should require the correct access token for its own audience.",
      followUp: "What is safe to log when a check fails?",
      reply:
        "Use a correlation ID and a safe failure category. Keep token values and unnecessary personal claims out of logs.",
    },
  ],
  related: ["jwt"],
  check: [
    "The issuer and time checks pass but aud contains only payroll. What should the library check return?",
    0,
    [
      "Reject the claim set",
      "This token does not name the library as a recipient.",
    ],
    ["Allow every endpoint", "The issuer can serve more than one API."],
    ["Ask the user to change a display name", "The failure concerns audience."],
  ],
  body: `The college runs a library and a payroll portal. Both trust the same sign-in service. A perfectly valid payroll access token arrives at the library API. The name is familiar and the expiry is tomorrow. Why should the library still refuse it?

## Who needs to learn what?

Imagine Meera opens a library app run by a college partner. The app wants to show her loans. Meera should sign in with the college and grant the relevant access without handing her college password to the partner.

Three conversations take place. The college verifies Meera. The app receives permission to perform a specific task. The library checks whether the app's request is allowed. Keeping those jobs separate explains the vocabulary.

| Item | Who uses it? | What question does it help answer? |
| --- | --- | --- |
| ID token in an OpenID Connect sign-in | The client application | Who signed in to this client? |
| Access token | The API receiving the request | Is this access intended for my API and what can it do? |
| Refresh token, if issued | The client presents it to the authorization server | May this client obtain fresh access under the current rules? |

If an interviewer asks whether to send an ID token to the loan API, start with this table. The client was the intended recipient of the identity information. The API needs the appropriate access token for that API.

## Put the roles in a real flow

A student uses a web client. The client asks an authorization server for permission to call a library API. The library is the **resource server**. In an authorization code flow with PKCE, the client obtains a short-lived code through a browser redirect and exchanges it with the required proof for tokens. Use supported framework integrations for this process.

OAuth 2 addresses delegated access. OpenID Connect adds an identity layer for sign-in. An ID token tells a client about authentication. An access token is intended for a resource server. JWT is a token format. An access token can instead be opaque and checked through an authorized introspection endpoint.

~~~sequence
Who issued it?|iss|Trust the configured issuer and use an established decoder to verify the token according to that issuer’s policy.
Who is it for?|aud|The library requires its own audience. A token addressed only to payroll must be rejected here.
Is it usable?|Time + scope|Check expiry and applicable time bounds. Map the allowed scopes, then apply operation and ownership rules.
~~~

## Translate the short claim names

A **claim** is a statement carried by a token. Imagine a verified access token with the following values. These are labels for discussion, with times shown in human-readable form.

| Claim | Example | Meaning |
| --- | --- | --- |
| \`iss\` | college | The trusted issuer |
| \`sub\` | member-3 | The subject within that issuer |
| \`aud\` | library | The intended recipient includes our API |
| \`exp\` | 11 AM | Expiry |
| \`scope\` | loans.read | The delegated operation includes reading loans |

At 10 AM the library can continue to its permission checks. Change just \`aud\` to payroll and the library should reject the token. Keep library as audience and ask to renew a loan. Reading a loan and changing its due date are different permissions. Keep the read permission and ask for Dev's private loan. The application still has to check ownership.

All three refusals have different explanations. The wrong audience is an unacceptable credential here. The other two can be authorization decisions after successful authentication.

## What changes after 11 AM?

~~~sequence
10 AM|Can continue|The token is intended for the library and the time window is open. We still need permission for this operation.
10:59 AM|Same decision|A token close to expiry can still be within its allowed time. The server checks the current request.
11:05 AM|Expired|A new request using the same expired token must obtain valid authorization. The fact that the earlier request succeeded does not extend its life.
~~~

Assume no clock tolerance. The token must be used before its expiry. At the expiry instant it is no longer valid under that rule. In a deployed system a deliberately small allowance for clock differences may affect the boundary. Reading the fields by eye is useful for understanding the policy. An actual API must verify the token with its configured security library before trusting the contents.

## Connect rules to the actual API

A Spring resource server typically uses a bearer token filter, authentication provider and configured decoder. Use trusted issuer configuration and the supported signature verification path. Require the intended audience and required claims explicitly. Map scopes to granted authorities such as \`SCOPE_loans.read\`. A valid token for this service still does not say which student's private records the subject may read.

> Login sahi hai, token ka time bhi sahi hai. Phir bhi agar token doosri service ke liye bana tha, toh library ko use accept nahi karna chahiye.

## Investigate a user disabled during a session

A self-contained access token may remain usable until expiry if the resource server only validates it locally. Choose an access lifetime and revocation strategy based on how quickly permissions must change. A refresh token goes to the authorization server to obtain another access token. Do not send it to a normal books endpoint. For workflows needing immediate policy changes consider an online check and define what happens if that dependency is unavailable.`,
};
