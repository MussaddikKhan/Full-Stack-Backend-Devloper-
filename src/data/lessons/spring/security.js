export default {
  lab: "SecurityTest#ownership",
  group: "Spring Security",
  topic: "spring",
  id: "security",
  name: "Security & testing",
  title: "Who may read a wallet balance?",
  related: ["private-export"],
  drills: [
    {
      id: "security-1",
      section: "Security & testing",
      title: "How do access and refresh tokens serve different purposes?",
      answer:
        "An access token authorizes API requests for a limited time. A refresh token is presented to the authorization server to obtain a new access token under its policy.",
      followUp: "Where should refresh tokens go?",
      reply:
        "Only to the intended authorization service. Store them securely, rotate and revoke according to the system’s threat model.",
    },
    {
      id: "security-2",
      section: "Security & testing",
      scenario: true,
      title: "An account was disabled but an existing token still works. Why?",
      answer:
        "A self-contained token may remain verifiable until expiry if the resource server never checks current account state.",
      followUp: "How could sensitive operations react sooner?",
      reply:
        "Use short lifetimes plus a current-state check, token introspection or a revocation mechanism where the risk warrants it. Account for added latency and outages.",
    },
    {
      id: "security-3",
      section: "Security & testing",
      title:
        "Does a successful Mockito test prove the Spring Security chain is active?",
      answer:
        "No. A unit test can invoke the service directly without any filter. Test the configured request path too.",
      followUp: "What should a failed ownership test assert besides status?",
      reply:
        "No sensitive fields in the response and no business change, including side effects.",
    },
  ],
  body: `A login establishes who you are. It does not give you access to every wallet. Consider a valid user with account 7 requesting the URL for account 8. The request looks legitimate to a system that checks only the token.

## A valid pass at the wrong door

Suppose Asha signs in successfully and opens her own wallet at \`/wallets/7\`. Now she follows a link to \`/wallets/8\`. Her identity has not changed. The resource she wants has. A security check that asks only “is she signed in?” gives the same answer to both requests.

~~~sequence
Identity|Asha|The server verifies the login evidence. A user ID typed into the request body would be just a claim.
Resource|Wallet 8|Look up this particular wallet under the user’s allowed accounts. Asha is allowed to read wallet 7 only.
Decision|Deny|Send no balance or owner details. Apply the same decision even when a caller skips the user interface and sends HTTP directly.
~~~

Turn this into a regression test with two real test accounts. Sign in as Asha, confirm her own request succeeds, then change only the wallet ID. Check both the status and the response body. A denial with a balance in the error details is still a privacy bug.

## Make two decisions

**Authentication** establishes identity. **Authorization** decides whether that identity can perform an action on a particular resource. A signature on a token protects integrity under the configured verification rules. An ordinary signed JWT payload can still be read by its holder. Do not put passwords or sensitive balances there.

~~~flow
Request|Bearer token|The client sends a token over HTTPS. A token is a credential and must stay out of logs.
Filter chain|Validate|The configured resource server checks the signature, trusted issuer, time bounds and intended audience.
Principal|Identity|The verified subject becomes part of the request security context. Use a stable identifier for account ownership.
Service|Permission|The query restricts lookup to the caller’s permitted wallets. An unrelated user cannot request a balance just by knowing the ID.
~~~

## Express the resource boundary

~~~java
WalletView balance(long walletId, String subject) {
    return wallets.findByIdAndOwnerSubject(walletId, subject)
        .map(WalletView::from)
        .orElseThrow(WalletNotFound::new);
}
~~~

Here the authenticated adapter passes the verified subject to a service. A missing result uses the same error for an absent and an inaccessible wallet, avoiding disclosure of existence. Some applications choose an explicit forbidden response instead. Decide the policy and test it consistently, including export, update and bulk endpoints.

Role checks alone can be too broad. Many users share ROLE_CUSTOMER. That does not mean each customer owns every account. Delegated access needs an explicit relationship with allowed actions and expiry.

## Browser-specific problems

Cookies can be sent automatically by a browser. A malicious cross-site action might exploit that fact, so protect state-changing cookie-authenticated requests against CSRF. CORS primarily determines which origins can read responses through browser scripts. It does not authorize a wallet operation. An API client outside the browser still needs the same permission checks.

## Diagnose a request that succeeds when it should fail

Asha can read wallet 7. Kabir owns wallet 8. If Asha receives wallet 8’s balance, first check which identity the service saw and which account the query selected. A signature check can succeed in this failure. It only proves the login evidence passed that check.

Run a small set of requests against the same protected route.

| Request | Expected result | What it tests |
| --- | --- | --- |
| No login | 401 for this API | The route requires authentication |
| Asha asks for 7 | 200 with her balance | A permitted owner can read |
| Asha asks for 8 | Denial without Kabir’s data | The check applies to this particular wallet |
| Expired credentials | 401 | The original login evidence is validated |

A resource policy may use 403 for denial or 404 to avoid disclosing whether a private wallet exists. Pick one policy and verify the body too. A denial containing Kabir’s balance is still a leak.

A plain JUnit test with a fake repository can exercise the ownership rule. A web test with a simulated user checks routing and access rules. To check signatures, issuer, intended audience and expiry, include the real authentication integration. Finally run the two-account case with stored records to catch a query that forgot to filter by owner.`,
};
