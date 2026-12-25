export default [
  {
    id: "boot",
    section: "Container & configuration",
    title: "What does Spring Boot add to Spring?",
    answer:
      "Spring manages objects and wires them together. Boot adds starter dependencies, conditional configuration and a convenient way to run an application with an embedded server. I can still supply my own beans.",
    followUp: "What does @SpringBootApplication combine?",
    reply:
      "Boot configuration, auto-configuration and component scanning. Put the application class above the packages you want scanned.",
  },
  {
    id: "inject",
    section: "Container & configuration",
    title: "What is dependency injection?",
    answer:
      "A class receives the objects it needs from outside. Spring can create a service and supply its repository through the constructor.",
    followUp: "How does this help testing?",
    reply:
      "I can pass a fake repository to the constructor and test borrowing rules without starting MySQL.",
    code: "@Service\nclass BookService {\n  private final BookRepository books;\n  BookService(BookRepository books) {\n    this.books = books;\n  }\n}",
  },
  {
    id: "beans",
    section: "Container & configuration",
    title: "How do @Component, @Service, @Repository and @Bean differ?",
    answer:
      "The first three mark classes for scanning. Service signals business logic. Repository identifies persistence code and supports exception translation when configured. A @Bean method returns an object the container should manage.",
    followUp: "How would you register a third-party client?",
    reply:
      "Use a @Bean factory method in a configuration class. I can configure the library object without editing its source.",
  },
  {
    id: "missing",
    section: "Container & configuration",
    scenario: true,
    title:
      "The API fails to start with no qualifying bean. How do you debug it?",
    answer:
      "I start at the failing constructor parameter. I check whether a matching implementation is registered, scanned and enabled by the active profile. For Boot auto-configuration I inspect the condition evaluation report with --debug.",
    followUp: "What if there are two implementations?",
    reply:
      "Use @Qualifier at the injection point or mark one default with @Primary. Prefer explicit selection for a particular payment gateway.",
  },
  {
    id: "cycle",
    section: "Container & configuration",
    scenario: true,
    title:
      "OrderService needs PaymentService and each depends on the other. What would you change?",
    answer:
      "A constructor cycle means neither object can be built first. I would move the checkout sequence into a coordinator that calls both, or extract the shared rule into a separate component.",
    followUp: "Would @Lazy fix the design?",
    reply:
      "It can postpone lookup through a proxy. It leaves the circular responsibility in place, so I would first untangle the workflow.",
  },
  {
    id: "scope",
    section: "Container & configuration",
    scenario: true,
    title: "Why does one customer see another customer’s cart?",
    answer:
      "A singleton service holding the current cart in an instance field shares that field across requests. I would make the service stateless and load each cart by authenticated owner.",
    followUp: "What is a Spring singleton?",
    reply:
      "One instance per bean definition per container by default. Request scope gives a separate instance per web request. Neither provides cross-server storage.",
  },
  {
    id: "config",
    section: "Container & configuration",
    title: "How do you change settings between development and production?",
    answer:
      "I bind related settings to a typed @ConfigurationProperties class and validate them at startup. Profiles enable environment-specific beans and defaults. Sensitive values come from a secret store or runtime injection.",
    followUp: "Why validate on startup?",
    reply:
      "A missing URL or invalid timeout should stop a deployment before requests start failing. Avoid printing credentials in errors.",
  },
  {
    id: "aop",
    section: "Container & configuration",
    title: "How does Spring AOP work?",
    answer:
      "A proxy wraps a bean and runs extra behavior before or after certain calls. Transactions and caching often use this mechanism, so business methods can focus on their rules.",
    followUp: "Why can a private method be a problem?",
    reply:
      "Proxy-based interception requires a call through the proxy. A private helper is internal to the object and cannot be intercepted this way.",
  },
  {
    id: "request",
    section: "HTTP & security",
    title: "What happens when a REST request arrives?",
    answer:
      "Spring routes the HTTP request to a controller. The controller reads the input, a service handles business rules and a repository talks to the database. Spring can return the result as JSON.",
    followUp: "Walk through GET /books/7.",
    reply:
      "The controller takes 7 from the path. The service looks up the book through the repository. Return 200 with the book or 404 if it is missing.",
  },
  {
    id: "rest",
    section: "HTTP & security",
    title: "@Controller or @RestController?",
    answer:
      "A controller can return a view name for rendering HTML. @RestController includes @ResponseBody, so Spring writes a method result to the HTTP response through a message converter.",
    followUp: "When would you return ResponseEntity?",
    reply:
      "When I want to choose status, headers and body together. A create endpoint can return 201 and a Location header.",
  },
  {
    id: "methods",
    section: "HTTP & security",
    title: "When do you use POST, PUT, PATCH and DELETE?",
    answer:
      "POST submits a request such as creating a server-named order. PUT replaces a resource at a known URI. PATCH describes changes. DELETE removes the resource association.",
    followUp: "Which calls are idempotent?",
    reply:
      "Repeating the same PUT or DELETE should have the same intended effect. A later DELETE can still return 404. A PATCH that increments a counter has a different effect each time.",
  },
  {
    id: "validation",
    section: "HTTP & security",
    scenario: true,
    title: "How do you validate input and handle errors?",
    answer:
      "I put constraints such as @NotBlank on request fields and use @Valid in the controller. A shared @RestControllerAdvice can translate exceptions into consistent HTTP errors.",
    followUp: "What if a book title is empty?",
    reply:
      "Return 400 with a field name and a clear message. Keep internal stack traces out of the response. Check business rules such as borrowing limits in the service.",
  },
  {
    id: "jwt",
    section: "HTTP & security",
    title: "How does JWT authentication work?",
    answer:
      "After login a server issues a signed token. The client sends it with requests. The API verifies the signature and checks claims such as expiry, issuer and audience before trusting the identity.",
    followUp: "What is authorization?",
    reply:
      "It decides what that identity may do. Check that a wallet belongs to the caller. A missing or invalid token usually gives 401. A known caller without permission may get 403.",
  },
  {
    id: "owner",
    section: "HTTP & security",
    scenario: true,
    title:
      "A user changes the account ID in a URL. How do you keep balances private?",
    answer:
      "I derive identity from a verified principal and restrict the query by account ID and owner. I check any delegated access explicitly and apply the same rule on exports and edits.",
    followUp: "How would you test it?",
    reply:
      "Create two users, sign in as A and request B’s record. Assert the agreed 403 or 404 response has no balance. Verify the owner can still read it.",
  },
  {
    id: "cors",
    section: "HTTP & security",
    title: "What is the difference between CORS and CSRF?",
    answer:
      "CORS controls whether browser code can read cross-origin responses. CSRF exploits credentials the browser sends automatically, such as cookies, to trigger an unwanted action.",
    followUp: "What should a cookie-based API do?",
    reply:
      "Keep CSRF protection for state changes, use appropriate cookie settings and allow only intended origins. A CORS policy alone cannot prevent all unwanted writes.",
  },
  {
    id: "versions",
    section: "HTTP & security",
    scenario: true,
    title: "How would you rename a field without breaking deployed clients?",
    answer:
      "I would first add the new response field, keep the old one during migration and publish a removal schedule. For an incompatible change I would support a new version while old clients move.",
    followUp: "How would you detect breakage?",
    reply:
      "Run consumer contract tests using real response shapes. Track client versions and validation failures before removing the older field.",
  },
  {
    id: "etag",
    section: "HTTP & security",
    scenario: true,
    title:
      "Two editors overwrite each other’s changes. How would your API prevent it?",
    answer:
      "Return a strong ETag representing the version. Require If-Match on edits. Use that version in the database update so only a matching row changes.",
    followUp: "Which status tells the editor to refresh?",
    reply:
      "412 Precondition Failed for a stale If-Match. If a precondition is required but absent I can return 428. Let the user compare the latest version.",
  },
  {
    id: "testing",
    section: "Testing & operations",
    title: "When do you use Mockito, @WebMvcTest and @SpringBootTest?",
    answer:
      "I use plain JUnit with a fake or Mockito for service rules. A web slice with MockMvc exercises routing, validation and JSON. A full Boot test checks wiring across layers.",
    followUp: "How do you test database-specific SQL?",
    reply:
      "Use a real instance of the target engine, for example a PostgreSQL Testcontainer with the actual migrations. A different in-memory dialect can hide errors.",
  },
  {
    id: "testcase",
    section: "Testing & operations",
    scenario: true,
    title: "What would you test before releasing a transfer endpoint?",
    answer:
      "I would test a successful debit and credit, insufficient funds, negative amounts, wrong owner and duplicate submissions. Verify balances and ledger entries in addition to HTTP responses.",
    followUp: "How would you prove rollback?",
    reply:
      "Make the second write fail after the first succeeds, let the transaction end, then read both balances in a separate transaction. Both must match their initial values.",
  },
  {
    id: "health",
    section: "Testing & operations",
    scenario: true,
    title: "The service is running but requests are slow. What signals matter?",
    answer:
      "I compare request rate, errors and latency percentiles by endpoint. Traces show where time goes. Pool wait times, database plans and upstream timing help isolate the cause. Actuator and Micrometer expose useful metrics.",
    followUp: "Why use p95 latency?",
    reply:
      "If p95 is 800 ms, about 95% of measured requests took at most 800 ms. A low average can hide a slow tail. Restrict management endpoints.",
  },
  {
    id: "readiness",
    section: "Testing & operations",
    scenario: true,
    title:
      "A database outage keeps restarting healthy application pods. What went wrong?",
    answer:
      "Liveness decides when to restart a stuck process. Readiness decides whether it should receive traffic. Making liveness depend on a shared database can restart every pod during one outage.",
    followUp: "What should the readiness check include?",
    reply:
      "Check dependencies required to serve the intended traffic. For optional features, return a degraded response. Avoid making all replicas unavailable for an optional dependency.",
  },
  {
    id: "retry",
    section: "Testing & operations",
    scenario: true,
    title: "A rate API is timing out. When do you retry?",
    answer:
      "Set a deadline. Retry transient failures only when repeating the operation is safe. Use a small attempt limit, increasing delays and random jitter. A circuit breaker can stop calls temporarily during persistent failures.",
    followUp: "Can I retry a payment POST?",
    reply:
      "Only with a reliable duplicate protection contract or after reconciling the outcome. A timeout may mean the response was lost after success.",
  },
  {
    id: "kafka",
    section: "Testing & operations",
    scenario: true,
    title: "Why use Kafka in a wallet?",
    answer:
      "One service can publish a payment event and other services can process it later. A slow notification service does not have to delay the payment response.",
    followUp: "What if the same event arrives twice?",
    reply:
      "I would store the event ID and the business update in one database transaction, with a unique constraint on the ID. A retry then cannot apply the same effect twice.",
  },
  {
    id: "redis",
    section: "Testing & operations",
    scenario: true,
    title: "How would you cache library data?",
    answer:
      "First look up the book in Redis. If the key is missing, load it from MySQL, cache it with an expiry and return it. This is called cache-aside.",
    followUp: "What happens after an edit?",
    reply:
      "Invalidate the cached copy after the database update commits. Expiry limits how long stale data can remain. Check availability in the database when borrowing.",
  },
  {
    id: "cloud",
    section: "Testing & operations",
    title: "Where do EC2, S3 and RDS fit?",
    answer:
      "EC2 runs application code on a virtual machine. S3 stores objects such as book covers. RDS manages a relational database for records such as loans.",
    followUp: "How would you restrict access?",
    reply:
      "Use a role with only the required S3 permissions. Keep the database private and allow connections only from the application security group.",
  },
  {
    id: "queue",
    section: "Testing & operations",
    scenario: true,
    title:
      "Reports fill the @Async executor. How do you protect login requests?",
    answer:
      "I would isolate report jobs in a separate bounded executor, monitor queue age and limit concurrent submissions. For durable jobs I would persist a job record and use a worker instead of relying on process memory.",
    followUp: "What does the API return?",
    reply:
      "For accepted asynchronous work return 202 with a status URL. For overload reject excess requests with a clear retry policy rather than silently dropping work.",
  },
];
