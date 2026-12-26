export default [
  {
    id: "transfer-api",
    title: "Design a transfer API that survives a double tap.",
    brief:
      "A user sends ₹500 to a friend, loses connectivity and retries. The first request may already have succeeded.",
    clarify:
      "Does the phone reuse one request ID for the same intent? Are both accounts in one database? I’ll assume yes and separate a retry from a new payment of the same amount.",
    design:
      "POST /transfers accepts an Idempotency-Key, destination, amount and currency. Resolve the sender from authentication. Store Transfer(sender, key, requestHash, status, receipt) with UNIQUE(sender, key). GET /transfers/{id} checks ownership.",
    flow: "Begin a transaction. Claim the key with an insert that handles conflicts. On a repeat compare the request fields and return the stored receipt, or reject a different payload with 409. Lock wallets in ID order, validate funds, write balanced ledger entries and store the receipt before committing.",
    tradeoff:
      "A database key works across application replicas. An in-memory duplicate check does not. Keep push notifications outside the transfer transaction by recording an outbox event. Retain keys for at least the promised retry window.",
    test: "Race two requests with the same key. Drop the first response after commit. The sender loses ₹500 once, the recipient gains ₹500 once and the retry gets the same transfer ID.",
    followUp: "What if the two accounts live in different services?",
    reply:
      "Persist a pending transfer and reserve funds. Send an idempotent credit command, then finalize or compensate after a definite outcome. Reconcile unknown outcomes before releasing the reservation.",
  },
  {
    id: "notify-service",
    title: "Design email and SMS notifications for overdue books.",
    brief:
      "One book can trigger a reminder each day. The email provider has an hourly quota and can return errors.",
    clarify:
      "Which time zone defines a day? Can users opt out? I’ll use the member’s local date and check channel preferences again before sending.",
    design:
      "A scheduler finds overdue loans and writes Notification(loanId, localDate, channel, nextAttempt, state), unique on the first three fields. A NotificationSender interface has email and SMS adapters. Expose delivery status to authorized staff.",
    flow: "Workers claim a small batch with leases. Before sending, check the loan is still open and apply the provider quota. Use the notification ID as a provider request key. Record success or schedule a delayed retry for temporary failures.",
    tradeoff:
      "Queues tolerate spikes but reminders can get stale. Expire old jobs and separate invalid addresses from temporary failures. If the provider lacks duplicate protection, a lost response can still mean a duplicate delivery.",
    test: "Run the scheduler twice. Simulate 429, a worker restart and a loan returned while waiting. Verify the job count, delayed retry and skipped reminder. Monitor oldest pending age.",
    followUp: "How do you keep SMS running during an email outage?",
    reply:
      "Separate channel queues, concurrency budgets and retry limits. Alert on each channel’s lag independently.",
  },
  {
    id: "delivery-policy",
    title:
      "Design a notification service that can switch providers without changing checkout.",
    brief:
      "A library offers email and SMS. One campus has no SMS account. Adding a new provider must not change lending rules.",
    clarify:
      "First separate a campus deployment choice from a member choice. I will let configuration decide which adapters exist and member preferences choose among available channels.",
    design:
      "Define a Sender interface with a channel and send operation. Inject a list of senders into a registry. Build a lookup keyed by business channel and fail startup on duplicate registrations. Supply a fake sender for tests.",
    flow: "Checkout records the loan and notification request together. A worker reads the member preference, looks up the sender and records delivery using a stable message ID. If no channel is available it reports an explicit unsupported choice.",
    tradeoff:
      "A single qualified default works for a fixed campus. Choosing a provider per request requires a registry or policy. Keep framework bean names private so a rename cannot break a member preference.",
    test: "Start contexts with one provider, two valid providers, a duplicate channel and no SMS. Verify the fake receives exactly the intended member and message in the success path.",
    followUp: "If email times out, should we immediately send SMS too?",
    reply:
      "First decide whether two deliveries are acceptable. Check provider status if available and honor the member's consent. A timeout can mean the first message already went out.",
  },
  {
    id: "return-copy",
    title: "Design a return endpoint that is safe to call twice.",
    brief:
      "An app loses the response while returning copy 42. In the meantime the copy may have been loaned to someone else.",
    clarify:
      "Is there a unique loan ID? I assume yes. A return closes one loan. It must never make a later borrower's copy available.",
    design:
      "Use PUT /loans/{id}/return with verified identity. Store returnedAt on the loan. A transaction checks the loan and updates its associated copy. Keep an audit record of who returned it.",
    flow: "Conditionally close only an active, authorized loan. If one row changed, release its copy and commit together. If no row changed, recheck the authorized loan and return the stored outcome for an already completed return. Leave current copy state alone on a repeat.",
    tradeoff:
      "Addressing the operation to a loan protects against a late retry releasing a new loan. A generic set-copy-available endpoint lacks that historical identity. Keep all writers consistent about lock order.",
    test: "Return loan A, borrow the same copy under loan B, then replay A's return. Loan B must remain open. Force a failure after closing A and confirm availability and loan status both roll back.",
    followUp: "How would the client recognize the original success?",
    reply:
      "Return a stable receipt containing the loan ID and original return time. Replays must not overwrite either.",
  },
  {
    id: "private-export",
    title: "Design a private statement export for a shared banking portal.",
    brief:
      "A customer requests a PDF today. The file is generated later. Membership of the account may change before download.",
    clarify:
      "Who may request and who may retrieve the file? I assume current account membership is required at both times. A generated file can expire.",
    design:
      "POST /accounts/{id}/exports creates a job with account ID, verified requester, status and expiry. Keep the file in private storage. Expose a status endpoint and an independently authorized download.",
    flow: "Check access when queuing the job. The worker reads scoped data and records completion. On download resolve the current caller, load the scoped job and verify membership and expiry again before streaming the file.",
    tradeoff:
      "A short-lived signed link reduces application traffic but can remain usable until expiry. For immediate revocation, use a download handler that checks current permission on every request.",
    test: "Use two accounts. Check owner success, a different user's denial, revoked membership, expired exports and access to a job that has not finished. Denied responses contain no statement data.",
    followUp: "Should the job keep the member's original bearer token?",
    reply:
      "No. Record the authorized intent and identifiers needed for audit. Run the worker under an appropriate service identity with narrowly scoped access.",
  },
  {
    id: "report-jobs",
    title:
      "Design a report queue that stays usable when a campus submits ten thousand jobs.",
    brief:
      "Generating a report takes seconds. Online checkout shares the database. A large batch must not starve ordinary borrowers.",
    clarify:
      "How long may a report wait, and can it be regenerated? Assume requests must survive restarts and each campus has its own quota.",
    design:
      "Create a job resource with a stable submission key, campus, requester, state and next attempt time. Persist before returning 202 with the status URL. Put a limit on pending jobs per campus.",
    flow: "Workers claim a bounded batch with an expiry on the claim. Generate outside the claim transaction, store the result privately and mark success. Limit report connections so checkout retains capacity.",
    tradeoff:
      "Larger concurrency may make reports faster initially but can make checkout time out. Measure queue age, checkout latency and connection wait together. Separate the pools when budgets need hard limits.",
    test: "Submit a burst from one campus, then a small job from another. Kill a worker after writing a report and check that recovery cannot publish duplicate results. Verify overload responses and eventual completion.",
    followUp: "What happens if the client repeats a timed-out submission?",
    reply:
      "Find the existing job by its scoped submission key. Compare input parameters before returning the original job ID or reporting a conflict.",
  },
];
