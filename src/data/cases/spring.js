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
];
