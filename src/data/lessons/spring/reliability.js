export default {
  topic: "spring",
  id: "reliability",
  name: "Production services",
  title: "Keeping a service useful when dependencies fail",
  related: [
    "health",
    "readiness",
    "retry",
    "kafka",
    "redis",
    "cloud",
    "queue",
    "cacheproxy",
    "webclient",
    "rate",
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

## Identify one business intent

The phone creates a fresh request ID for one payment and reuses it on retry. Scope the ID to the authenticated customer. Store a fingerprint of the important fields so the same ID cannot silently authorize a different payment.

~~~flow
Accept|Request ID|Validate ownership, amount and currency. A repeated intent has the original ID.
Claim|Unique key|An atomic database constraint coordinates all application replicas. Two simultaneous attempts cannot both claim the same intent.
Commit|Receipt|For one local database, commit the ledger changes, response and outgoing event together. A duplicate reads the existing outcome.
Publish|Notification|A worker sends recorded events later. The receipt does not depend on the email provider being healthy.
~~~

A read followed by a separate insert is vulnerable to a race. Let the database decide which transaction claims the key. For a request still in progress, return a status resource or wait within a fixed budget. Reject a different payload for an already used key.

## Separate the important path

A database transaction cannot unsend an HTTP call. If another provider moves the money, store a pending transfer and use the provider’s duplicate protection. A timeout means **unknown outcome**. Reconcile by looking up the original reference before deciding whether to repeat or reverse anything.

For local notifications, insert a row in an outbox table in the same transaction as the payment. A worker publishes that row to Kafka. It could crash just after publishing. A consumer should use a stable event ID and keep its processed marker and local change together. Ordering is usually scoped to a partition. Choose a key such as wallet ID when per-wallet order matters.

## Handle a slow dependency

A timeout bounds a single attempt. A retry can recover a transient problem when repetition is safe. Backoff adds delay between attempts. Random jitter prevents many clients retrying at exactly the same time. A circuit breaker temporarily stops calls after repeated failures. A separate pool or concurrency limit stops one failing dependency from consuming all request workers.

A cache can serve a recently viewed book description. The cached balance is not authority to spend. Every fallback needs a statement about how stale the data may be and which decisions it may influence.

## Find the fault with evidence

Suppose p95 response time rose from 200 ms to 2 seconds. Follow a slow request ID across components. If 1.8 seconds went into waiting for a database connection, investigate connection usage and transaction duration. Adding web threads could simply create a longer queue.

> Timeout ka matlab reply nahi mila. Payment fail hua, ye abhi prove nahi hua.

Record a trace for a lost response after commit. Verify that a retry returns the same receipt and only one debit exists. This is stronger evidence than a diagram saying “exactly once”.`,
};
