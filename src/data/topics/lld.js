export default [
  {
    id: "approach",
    section: "Modeling a service",
    title: "How do you start a low-level design interview?",
    answer:
      "I clarify who uses the service, the main action and the rule that must never break. I walk through one example, identify objects and responsibilities, then show the method calls, persistence boundary and failure cases.",
    followUp: "What distinguishes LLD from high-level design?",
    reply:
      "High-level design chooses services, storage and communication. Low-level design shows classes, contracts, state changes and how they collaborate for a request.",
  },
  {
    id: "bookcopy",
    section: "Modeling a service",
    scenario: true,
    title: "A library owns five copies of one title. What classes do you need?",
    answer:
      "Book holds title and ISBN. BookCopy has a barcode and status. Loan links one copy to a member with due and return dates. LendingService coordinates the operation and a policy decides eligibility.",
    followUp: "Why avoid a borrowed flag on Book?",
    reply:
      "One copy can be on loan while four remain available. Enforce one active loan per copy and test simultaneous borrow attempts.",
  },
  {
    id: "valueobject",
    section: "Modeling a service",
    scenario: true,
    title: "How would you stop code from adding rupees to dollars?",
    answer:
      "I would model Money as an immutable value containing an amount and a currency. Its plus method checks that currencies match. Conversion is explicit and records the exchange rate and rounding rule.",
    followUp: "How do you compare amounts?",
    reply:
      "Normalize to the chosen currency precision at the boundary. A value object compares by its values. A wallet is an entity with an identity that survives balance changes.",
  },
  {
    id: "composition",
    section: "Modeling a service",
    title: "Why prefer composition over inheritance for optional features?",
    answer:
      "Composition lets an object delegate behavior to another object. A notifier can wrap an email sender with logging or retries without creating a subclass for every combination.",
    followUp: "When is inheritance appropriate?",
    reply:
      "When the child really can be used everywhere the parent is expected, with the same promises about inputs and results.",
  },
  {
    id: "responsibility",
    section: "Modeling a service",
    scenario: true,
    title:
      "A checkout class calculates fees, saves orders and sends emails. What would you split?",
    answer:
      "Under the single responsibility principle I split by reason to change. FeePolicy owns fee rules, OrderRepository owns persistence and a notification handler owns delivery. CheckoutService coordinates the use case.",
    followUp: "Do you need a service for every method?",
    reply:
      "No. Keep closely related rules together. A separate boundary should make a change or test simpler.",
  },
  {
    id: "ocp",
    section: "Modeling a service",
    scenario: true,
    title:
      "How would you add a new discount every month without editing checkout?",
    answer:
      "The open/closed principle suggests a stable discount contract. Put each rule behind it, supply eligible rules through configuration and document order and caps. Checkout asks the policy for a total.",
    followUp: "What if two discounts conflict?",
    reply:
      "Define whether they stack or only the best applies. Test ties, an empty rule list and totals that would become negative.",
  },
  {
    id: "liskov",
    section: "Modeling a service",
    scenario: true,
    title:
      "A read-only account throws on every withdrawal. Which principle is at risk?",
    answer:
      "Liskov substitution means a subtype must honor its base contract. If the base promises withdrawal for eligible balances, a read-only implementation breaks that promise. Separate read access from spending capability.",
    followUp: "How does interface segregation help?",
    reply:
      "Give balance screens a BalanceReader and payment code a DebitAccount. Each client depends only on the operations it needs.",
  },
  {
    id: "dip",
    section: "Modeling a service",
    title: "Explain dependency inversion using your wallet.",
    answer:
      "High-level transfer rules should depend on an ExchangeRates contract. A provider adapter implements that contract. The business logic does not need to know the vendor’s response format.",
    followUp: "Is dependency injection the same concept?",
    reply:
      "Injection is how a dependency is supplied. Inversion is about which direction code depends. I can inject a concrete vendor client and still couple business rules to it.",
  },
  {
    id: "factory",
    section: "Patterns & trade-offs",
    title: "When would you use a factory instead of a constructor?",
    answer:
      "A named factory can express intent, validate arguments and select an implementation. For example, a factory can choose a payment gateway from a configured registry without exposing credentials to callers.",
    followUp: "Factory versus Strategy?",
    reply:
      "A factory chooses or creates an object. A strategy is the interchangeable behavior the object provides. They can work together.",
  },
  {
    id: "builder",
    section: "Patterns & trade-offs",
    title: "When is a Builder worth the extra code?",
    answer:
      "A request with many optional filters is hard to read as a list of constructor arguments. A builder gives names to choices and validates combinations when building the final object.",
    followUp: "What belongs in build()?",
    reply:
      "Cross-field checks such as start date before end date, safe defaults and defensive copies of collections. For two required fields a constructor may be enough.",
  },
  {
    id: "singleton",
    section: "Patterns & trade-offs",
    title: "When can a Singleton cause trouble?",
    answer:
      "One shared instance can hide mutable global state and make tests depend on execution order. For stateless services I prefer a container-managed instance and explicit dependencies.",
    followUp: "Does a Singleton ensure one job across a cluster?",
    reply:
      "No. Several application processes can each have an instance. Use a shared job claim or scheduling system with duplicate protection.",
  },
  {
    id: "adapter",
    section: "Patterns & trade-offs",
    scenario: true,
    title:
      "A second exchange-rate provider returns inverted currency pairs. How do you integrate it?",
    answer:
      "Write an adapter that translates the provider result to one internal quote contract with base, target, rate and expiry. Validate direction and reject missing or zero rates before inversion.",
    followUp: "What tests catch the mistake?",
    reply:
      "Use a known quote such as two B per A. Converting ten A must yield twenty B. Test the reversed pair, rounding and expired quotes.",
  },
  {
    id: "decorator",
    section: "Patterns & trade-offs",
    scenario: true,
    title: "How would you add metrics to multiple senders?",
    answer:
      "I would wrap a Sender in a MeasuringSender that implements the same contract and delegates the call. A decorator adds behavior without changing each underlying class.",
    followUp: "Where do retries go?",
    reply:
      "An outer timer measures total time including retries. A timer around the inner sender measures each attempt. Track both when diagnosing failures.",
  },
  {
    id: "state",
    section: "Patterns & trade-offs",
    scenario: true,
    title:
      "Orders can be created, paid, shipped or cancelled. How do you prevent illegal transitions?",
    answer:
      "Define allowed transitions on the order. A simple enum and transition table are enough initially. A State object per phase helps when behavior grows. Persist the new state with a version check.",
    followUp: "What if cancellation races shipping?",
    reply:
      "Use a conditional update from PAID to exactly one next state. The losing operation reloads the order and reports the outcome.",
  },
  {
    id: "observer",
    section: "Patterns & trade-offs",
    scenario: true,
    title:
      "After a loan starts, students want reminders and staff want reports. What pattern fits?",
    answer:
      "Publish a LoanStarted event. Separate observers schedule reminders and update reports. The borrowing code remains focused on the loan rule.",
    followUp: "What if a process dies before observers run?",
    reply:
      "In-memory listeners can lose work. If delivery matters, store an event in the same transaction as the loan and publish it asynchronously with retries.",
  },
  {
    id: "command",
    section: "Patterns & trade-offs",
    scenario: true,
    title: "How would you represent a retryable refund job?",
    answer:
      "A command object can hold a refund ID, payment reference, amount and reason. A handler rechecks permissions and current state when executing. Store a durable result under the command ID.",
    followUp: "How do you undo a completed refund?",
    reply:
      "Financial history should remain auditable. If business rules allow correction, record a separate authorized compensating operation.",
  },
  {
    id: "micro",
    section: "Service boundaries",
    title: "When would you avoid microservices?",
    answer:
      "For a small team with one release schedule I would start with modules inside one application. It is easier to deploy and keep database writes consistent.",
    followUp: "When would you split a service out?",
    reply:
      "A clear business boundary with independent scaling or release needs can justify a split. I would account for network failures and tracing across services.",
  },
  {
    id: "partial",
    section: "Service boundaries",
    scenario: true,
    title: "What if a transfer fails halfway through?",
    answer:
      "Inside one database I would use one transaction for both balances. Across services I would track the transfer as pending until the result is known.",
    followUp: "What if the credit request times out?",
    reply:
      "A timeout leaves the result unknown. Query the status or retry with the same transfer ID and duplicate protection. Reverse the debit only after confirming the credit failed.",
  },
  {
    id: "outbox",
    section: "Service boundaries",
    scenario: true,
    title:
      "An order commits but Kafka is unavailable. What prevents a lost event?",
    answer:
      "Write the order and an outbox row in one database transaction. A worker reads unpublished rows, sends them and records successful delivery. Keep the same event ID on retries.",
    followUp: "The worker crashes after sending. Now what?",
    reply:
      "It may send twice. A consumer can store processed event IDs with its local business update. Monitor the age of the oldest pending event.",
  },
  {
    id: "sync",
    section: "Service boundaries",
    scenario: true,
    title:
      "A product page calls five services in sequence. How would you reduce waiting?",
    answer:
      "Map the dependency graph first. Fetch independent information concurrently under one deadline. Serve optional reviews separately and batch repeated lookups. Keep price and availability explicit if either is unknown.",
    followUp: "Why avoid unlimited parallelism?",
    reply:
      "It can exhaust connection pools and overload downstream services. Limit concurrency per dependency and measure tail latency.",
  },
];
