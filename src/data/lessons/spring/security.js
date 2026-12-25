export default {
  topic: "spring",
  id: "security",
  name: "Security & testing",
  title: "Who may read a wallet balance?",
  related: ["jwt", "owner", "cors", "securitychain", "testing", "testcase"],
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

## Prove the behavior

1. Use plain JUnit with a fake repository for the ownership rule.
2. Use a web slice with the relevant security configuration for unauthenticated, authorized and wrong-owner requests.
3. Test actual authentication integration, including invalid issuer, expiry and audience. A mocked principal bypasses those checks.
4. Run a database test with users A and B. Check that the returned payload never contains B’s amount for A.

> Token sahi hai matlab aadmi kaun hai pata chal gaya. Abhi bhi check karna hai ki locker usi ka hai ya nahi.

When describing this in an interview, say which checks were actually wired into your code. Knowing what should be validated is a useful design answer even if your current demo implements only part of it.`,
};
