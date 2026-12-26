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
  body: `Imagine the interviewer hands you a marker. “Our banking app has one endpoint for viewing a wallet. Walk me through a request from Asha's phone until a balance appears. Then explain how you keep Kabir's balance private.” Start with the one decision every layer has to preserve.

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

## Draw the request with real values

Assume Asha's verified account identifier is 3. Here is the entire wallet table for this example.

| Wallet | Owner | Balance |
| --- | --- | --- |
| 7 | 3 | ₹520 |
| 8 | 8 | ₹900 |
| 9 | 3 | ₹120 |

The controller receives \`GET /wallets/7\`. The number 7 identifies a wallet. The number 3 comes from the authenticated account. Those values play different roles. Comparing 7 with 3 would reject Asha's valid request.

~~~sql
select id, balance
from wallet
where id = :requestedWallet
  and owner_id = :verifiedAccount
~~~

For wallet 7 and account 3, both conditions match. For wallet 8 and account 3, no row matches. The database does not need to send Kabir's balance to the service for the service to decide what to hide.

The login system may supply an external subject instead of account number 3. Resolve it under the correct trusted issuer to a stable internal identity, or carry the appropriate issuer and subject through your lookup. The short example below assumes one trusted issuer and a repository using that subject directly.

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

A plain JUnit test with a fake repository can exercise the ownership rule. A web test with a simulated user checks routing and access rules. To check signatures, issuer, intended audience and expiry, include the real authentication integration. Finally run the two-account case with stored records to catch a query that forgot to filter by owner.

> URL mein wallet 7 hai aur login se account 3 mila. Ye alag cheezon ke IDs hain. Sawaal ye hai ki wallet 7 ka owner kaun hai, aur kya us account ko ye kaam karne ki permission hai?

## The follow-up that changes the design

“Asha can now share a statement with her accountant for one week. Can we just give the accountant access to her wallet?”

A statement is one document over a particular reporting period. A live wallet is a changing financial account. Giving access to the whole wallet grants much more than the requirement describes.

Record a permission linking the accountant, the statement, the allowed action and the expiry. Check it when the file is requested. If statement preparation runs in a background job, a successful check on Monday does not guarantee the accountant still has access when the download becomes ready on Friday. Handle revocation and expiry at the point of access.

## A short answer you can give at the whiteboard

“I take the wallet ID from the request and the caller's identity from verified authentication. I check the operation the caller is allowed to perform, then restrict the lookup to the requested wallet and that caller's permitted accounts. I return only the fields needed for this view. I use the same rule for history and downloads, and I check the case where a signed-in customer requests another customer's wallet.”

If asked how you know the rule works, use accounts 3 and 8 from the table. You can now explain why wallet 9 should succeed for Asha, why wallet 8 should fail and why those two decisions should still hold when the request comes through an export feature.`,
};
