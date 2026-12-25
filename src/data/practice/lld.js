export default [
  {
    id: "split",
    section: "Whiteboard drills",
    scenario: true,
    title:
      "How would you split ₹100 equally among three people without losing a paisa?",
    answer:
      "Represent the total as 10,000 paise. An EqualSplit policy assigns 3,333 to everyone and distributes the remaining unit in a stable participant order. Store each share alongside the expense.",
    followUp: "What invariant would you test?",
    reply:
      "All shares sum to the original total. Reject an empty group, negative amounts and duplicate members before calling this method.",
    code: "long share(long paise, int people, int index) {\n  long base = paise / people;\n  return base + (index < paise % people ? 1 : 0);\n}",
  },
  {
    id: "atm",
    section: "Whiteboard drills",
    scenario: true,
    title: "Design an ATM withdrawal when available notes are limited.",
    answer:
      "Model CashInventory, NotePlanner and WithdrawalCoordinator. Compute an exact combination using available notes. Reserve funds and notes, record the dispenser result and finalize on success. Release reservations on a definite failure.",
    followUp: "Why is taking the largest note first risky?",
    reply:
      "With one 500 note, three 200 notes and no smaller notes, 600 is possible using three 200 notes. Taking 500 first leaves an impossible remainder. Reconcile an unknown dispense result before refunding.",
  },
  {
    id: "elevator",
    section: "Whiteboard drills",
    scenario: true,
    title: "How would you model an elevator system with several cars?",
    answer:
      "Each Elevator owns a floor, direction, door state and ordered stops. A Dispatcher selects a car for a HallRequest. A separate controller handles movement and safety checks. Floor buttons inside a car add stops directly.",
    followUp: "Why not always choose the closest car?",
    reply:
      "A nearby car may be full or going the opposite way. Compare direction, capacity and wait time. Test that an older request cannot wait forever under steady traffic.",
  },
  {
    id: "logger",
    section: "Whiteboard drills",
    scenario: true,
    title: "Design a logger with console and file outputs.",
    answer:
      "A LogEvent holds time, level, message and context. Logger checks a threshold, Formatter produces text and each Appender owns one destination. Inject a clock for tests and redact sensitive fields before distribution.",
    followUp: "What if the disk stalls?",
    reply:
      "Use a bounded queue with an explicit overload policy. Count dropped low-priority messages. For required audit events use a durable path with defined failure handling.",
  },
  {
    id: "shortlink",
    section: "Whiteboard drills",
    scenario: true,
    title: "Design a URL shortener with custom aliases and expiration.",
    answer:
      "A ShortLink stores alias, destination, owner and expiry. A LinkService validates a permitted web destination and claims a unique alias. A lookup checks expiry and returns a temporary redirect when the target may change.",
    followUp: "Two people ask for the same alias. What happens?",
    reply:
      "Let the database enforce uniqueness. Return a conflict for a custom name. Retry a generated alias a bounded number of times. Ensure any cache expires no later than the link.",
  },
  {
    id: "ratelld",
    section: "Whiteboard drills",
    scenario: true,
    title: "How would you model a per-user request limiter in Java?",
    answer:
      "Separate a key resolver, a rule holding capacity and refill rate, and a bucket tracking tokens and last update. In one atomic step refill up to capacity, check cost and consume if available. Use monotonic elapsed time within a process.",
    followUp: "How would you test without sleeping?",
    reply:
      "Inject a controllable time source. Verify an initial burst, zero available tokens, fractional refill and the capacity cap. For multiple servers implement the atomic step in a shared store.",
  },
  {
    id: "stockreserve",
    section: "Whiteboard drills",
    scenario: true,
    title:
      "How would you reserve stock for a shopping cart that may be abandoned?",
    answer:
      "Inventory tracks available and reserved quantities. A Reservation records quantity, expiry and status. A short transaction moves units into reserved stock only if enough remain. Confirm consumes a live hold. Expiry returns units once.",
    followUp: "Payment and expiry happen together. Who wins?",
    reply:
      "Both attempt a conditional transition from HELD. Only one may change the state. Route a payment on an expired reservation to a refund or review workflow.",
  },
];
