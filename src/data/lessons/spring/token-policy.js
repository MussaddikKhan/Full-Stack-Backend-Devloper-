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
  body: `Two services share a trusted identity provider. A member signs in successfully and presents a token intended for payroll to the library API. It is recent and the issuer is familiar. Should the library use it? Start with who issued the token, who should receive it and what it allows.

## Put the roles in a real flow

A student uses a web client. The client asks an authorization server for permission to call a library API. The library is the **resource server**. In an authorization code flow with PKCE, the client obtains a short-lived code through a browser redirect and exchanges it with the required proof for tokens. Use supported framework integrations for this process.

OAuth 2 addresses delegated access. OpenID Connect adds an identity layer for sign-in. An ID token tells a client about authentication. An access token is intended for a resource server. JWT is a token format. An access token can instead be opaque and checked through an authorized introspection endpoint.

~~~sequence
Who issued it?|iss|Trust the configured issuer and use an established decoder to verify the token according to that issuer’s policy.
Who is it for?|aud|The library requires its own audience. A token addressed only to payroll must be rejected here.
Is it usable?|Time + scope|Check expiry and applicable time bounds. Map the allowed scopes, then apply operation and ownership rules.
~~~

## Run a claim check with a frozen clock

~~~java
var time = new JwtTimestampValidator(Duration.ZERO);
time.setClock(Clock.fixed(now, ZoneOffset.UTC));
~~~

The test uses a fixed instant so it never sleeps. It builds three **synthetic claim sets**. All have the same issuer and subject. A future expiry with library audience passes. Changing the audience to payroll fails. Keeping library but moving expiry into the past also fails. The test checks claim rules only. It does not sign a token or test a production decoder.

## Connect rules to the actual API

A Spring resource server typically uses a bearer token filter, authentication provider and configured decoder. Use trusted issuer configuration and the supported signature verification path. Require the intended audience and required claims explicitly. Map scopes to granted authorities such as \`SCOPE_loans.read\`. A valid token for this service still does not say which student's private records the subject may read.

> Login sahi hai, token ka time bhi sahi hai. Phir bhi agar token doosri service ke liye bana tha, toh library ko use accept nahi karna chahiye.

## Investigate a user disabled during a session

A self-contained access token may remain usable until expiry if the resource server only validates it locally. Choose an access lifetime and revocation strategy based on how quickly permissions must change. A refresh token goes to the authorization server to obtain another access token. Do not send it to a normal books endpoint. For workflows needing immediate policy changes consider an online check and define what happens if that dependency is unavailable.`,
};
