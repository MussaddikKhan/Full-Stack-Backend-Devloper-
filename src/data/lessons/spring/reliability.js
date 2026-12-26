export default {
  lab: "LoanTest#aSecondBorrowerGetsAConflict",
  group: "Build & operate",
  topic: "spring",
  id: "reliability",
  name: "Production services",
  title: "Keeping a service useful when dependencies fail",
  related: [
    "health",
    "readiness",
    "retry",
    "kafka",
    "cloud",
    "transfer-api",
    "notify-service",
  ],
  drills: [
    {
      id: "reliability-1",
      section: "Production services",
      scenario: true,
      title: "What is a cache stampede?",
      answer:
        "Many requests miss the same expired popular entry and all hit the database together. The cache can increase peak database load at that instant.",
      followUp: "How would you reduce the spike?",
      reply:
        "Coordinate one refresh per key, spread expirations and serve stale data only for reads whose contract permits it.",
    },
    {
      id: "reliability-2",
      section: "Production services",
      title: "What is the difference between a queue and a retained event log?",
      answer:
        "A work queue commonly distributes tasks among competing workers. A retained log lets independent groups maintain positions and replay events within retention.",
      followUp: "Why would a payment service care?",
      reply:
        "Notifications and reporting may need the same event independently. Each consumer must handle reprocessing without duplicating effects.",
    },
    {
      id: "reliability-3",
      section: "Production services",
      scenario: true,
      title:
        "If a gateway retries three times and a downstream client also tries three times, what is the risk?",
      answer:
        "Retries multiply across layers. Three total attempts at each layer can produce nine downstream attempts for one request.",
      followUp: "How should the team coordinate retries?",
      reply:
        "Choose an owner, propagate a deadline, bound attempts and watch the number of attempts per original request.",
    },
  ],
  body: `A payment succeeds. The server loses its connection before the phone receives the receipt. The user presses Pay again. A second charge is a much more serious failure than a slow response.

## Follow one payment across two requests

Asha wants to pay ₹520 **once**. Her phone may have to send two HTTP requests. Counting incoming requests cannot tell the server how many purchases she meant to make. The phone needs a way to say “this is still the same purchase”.

~~~sequence
First tap|Key A7|Create a unique key for this purchase and save it before sending. The server records the key with the customer and the amount.
Lost reply|Paid ₹520|The payment finishes. The phone never gets the receipt. The stored outcome is the evidence that can resolve this disagreement.
Retry|Key A7 again|The server recognises the same customer, key and amount. It returns the recorded receipt without issuing a second payment.
~~~

Now try two intentional purchases of ₹520. Give them different keys. A rule that dropped all equal amounts within a minute would wrongly block the second purchase. The identity belongs to the action the customer intended.

## Identify one business intent

The phone creates a fresh request ID for one payment and reuses it on retry. Scope the ID to the authenticated customer. Store a fingerprint of the important fields so the same ID cannot silently authorize a different payment.

~~~flow
Accept|Request ID|Validate ownership, amount and currency. A repeated intent has the original ID.
Claim|Unique key|An atomic database constraint coordinates all application replicas. Two simultaneous attempts cannot both claim the same intent.
Commit|Receipt|For one local database, commit the ledger changes, response and outgoing event together. A duplicate reads the existing outcome.
Publish|Notification|A worker sends recorded events later. The receipt does not depend on the email provider being healthy.
~~~

A read followed by a separate insert is vulnerable to a race. Let the database decide which transaction claims the key. For a request still in progress, return a status resource or wait within a fixed budget. Reject a different payload for an already used key.

## Three callers reuse a key

An **idempotency key** is a label for one intended operation. For a payment, repeating that intent should have the same financial effect as doing it once. It does not mean that every response must arrive at the same time or contain an identical status while the first attempt is still running.

| What the server already knows about A7 for Asha | Next request | Safe response |
| --- | --- | --- |
| ₹520 to the library completed | Same amount and recipient | Return the existing receipt |
| ₹520 to the library still pending | Same amount and recipient | Report that it is pending and show where to check |
| ₹520 to the library completed | ₹520 to a different recipient | Reject the conflicting use of the key |

The last row explains why the amount alone is insufficient. Keep the fields that define the action, including currency and destination. Scope the lookup to the caller. A second customer using the same short example key must never see Asha's receipt.

How long should we remember it? At least cover the documented retry window and account for delayed delivery. If a device can send an old request tomorrow and the service forgets the key tonight, the guarantee has a gap.

## Separate the important path

A database transaction cannot unsend an HTTP call. If another provider moves the money, store a pending transfer and use the provider’s duplicate protection. A timeout means **unknown outcome**. Reconcile by looking up the original reference before deciding whether to repeat or reverse anything.

For local notifications, insert a row in an outbox table in the same transaction as the payment. A worker publishes that row to Kafka. It could crash just after publishing. A consumer should use a stable event ID and keep its processed marker and local change together. Ordering is usually scoped to a partition. Choose a key such as wallet ID when per-wallet order matters.

## Handle a slow dependency

A timeout bounds a single attempt. A retry can recover a transient problem when repetition is safe. Backoff adds delay between attempts. Random jitter prevents many clients retrying at exactly the same time. A circuit breaker temporarily stops calls after repeated failures. A separate pool or concurrency limit stops one failing dependency from consuming all request workers.

A cache can serve a recently viewed book description. The cached balance is not authority to spend. Every fallback needs a statement about how stale the data may be and which decisions it may influence.

## Spend a one-second deadline on paper

Assume the caller gives us 1,000 ms. We reserve 100 ms to finish our own work. The first call takes 600 ms before giving up. We spend another 100 ms waiting before retrying. That leaves **200 ms** for the next attempt. A new 600 ms wait would exceed the original promise even though each attempt obeyed its own timeout.

Now suppose the gateway tries three times, our service tries three times for each incoming call, and the HTTP client underneath it also makes three attempts. One customer action can produce up to **27 calls** to an already struggling dependency. Pick one layer to own retries, cap the total time and repeat only when the outcome can be established safely.

> Phone ko receipt nahi mili. Isse sirf reply ka pata chalta hai. Paise kate ya nahi, uska jawab payment record dega.

## What made one request take two seconds?

Suppose the 95th percentile, often written p95, rises from 200 ms to 2 seconds. In a group of 100 requests, think about the duration around the 95th request after sorting by time. Most requests can look fine while a group of customers waits a long time.

Follow a slow request using the same request ID in each log. Suppose the two seconds break down like this.

| Work | Elapsed time |
| --- | --- |
| Parse input and verify identity | 20 ms |
| Wait for an available database connection | 1,800 ms |
| Run the query and commit | 150 ms |
| Prepare the reply | 30 ms |

Start with the 1,800 ms. Look for a transaction holding a connection while it waits on a remote call. Adding web threads can simply queue more callers for that same connection. Measure again after changing one thing.

Next simulate a lost reply after the database commit. Retry with the same customer and key. The second response should contain the original receipt, and a database read should show only one debit. A fast duplicate payment is still a broken payment.`,
};
