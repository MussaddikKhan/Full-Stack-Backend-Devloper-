export default [
  {
    id: "binding",
    section: "Hands-on Spring",
    scenario: true,
    title: "How do you bind a path, a query parameter and a JSON body?",
    answer:
      "Use @PathVariable for the resource ID, @RequestParam for optional controls and @RequestBody for JSON. Validate request DTOs. Keep account ownership and privileged fields out of client-controlled objects.",
    followUp: "When do 400 and 415 apply?",
    reply:
      "Malformed JSON can produce 400. An unsupported request media type can produce 415. Check Content-Type before debugging the service method.",
    code: '@PostMapping("/books/{id}/reviews")\nReviewView create(@PathVariable("id") long id,\n    @RequestParam(defaultValue = "false", name = "draft") boolean draft,\n    @Valid @RequestBody ReviewInput input) {\n  return reviews.create(id, draft, input);\n}',
  },
  {
    id: "securitychain",
    section: "Hands-on Spring",
    scenario: true,
    title: "An unauthenticated request never reaches your controller. Why?",
    answer:
      "Spring Security runs a servlet filter chain before Spring MVC. A matching SecurityFilterChain can authenticate a request, populate its security context and reject it before dispatch. I check which chain and request matcher applied.",
    followUp: "Where do you check ownership?",
    reply:
      "Authorize the route, then check resource permissions at the service boundary or with method security. A valid login alone does not prove the user owns that record.",
  },
  {
    id: "filter",
    section: "Hands-on Spring",
    scenario: true,
    title:
      "Where would you attach a correlation ID, a handler timer and an audit rule?",
    answer:
      "A servlet filter can wrap the whole web request and set up logging context early. A HandlerInterceptor knows the selected MVC handler. A service-level aspect can observe method calls from web and non-web entry points.",
    followUp: "How do you avoid leaking an ID across requests?",
    reply:
      "Clear thread-bound logging context in finally and propagate it deliberately to asynchronous tasks. Validate externally supplied correlation IDs.",
  },
  {
    id: "cacheproxy",
    section: "Hands-on Spring",
    scenario: true,
    title: "Why does a @Cacheable method still hit the database?",
    answer:
      "I check whether caching is enabled, the call reaches the proxied bean, the key is stable and the entry is still alive. Calls from another method on the same object can bypass proxy interception.",
    followUp: "Which key keeps a shared catalog safe?",
    reply:
      "Include every dimension affecting the result, such as tenant, locale and book ID. Recheck permissions on every request and evict affected entries after commits.",
  },
  {
    id: "configorder",
    section: "Hands-on Spring",
    scenario: true,
    title:
      "A production environment variable seems ignored. What do you check?",
    answer:
      "Check the active profiles, the property name and which source wins. In normal Boot usage command-line properties can override environment variables, which can override application configuration files.",
    followUp: "How do environment variables map to names?",
    reply:
      "For a typical Boot environment variable replace dots with underscores, remove dashes and uppercase the name. Verify the bound value safely without exposing secrets.",
  },
  {
    id: "bean-lifecycle",
    section: "Hands-on Spring",
    scenario: true,
    title: "How do you initialize a bean and release its resources?",
    answer:
      "After construction and injection a @PostConstruct method can validate local configuration. A @PreDestroy method can close owned resources on orderly shutdown. Use the jakarta.annotation package in modern Spring Boot.",
    followUp: "Can you rely on shutdown to persist pending orders?",
    reply:
      "No. Processes can die abruptly. Persist business data during normal processing and make startup recovery safe.",
  },
  {
    id: "webclient",
    section: "Hands-on Spring",
    scenario: true,
    title:
      "Should a Spring MVC application switch to WebFlux for higher traffic?",
    answer:
      "I would measure where requests wait first. MVC fits blocking persistence like JPA. WebFlux can handle many concurrent waits when the entire chain is nonblocking. Blocking the event loop with database calls can hurt throughput.",
    followUp: "RestClient or WebClient?",
    reply:
      "Use RestClient for a straightforward synchronous call on a supported Spring version. WebClient suits reactive streams and nonblocking composition. Configure deadlines for both.",
  },
  {
    id: "rate",
    section: "Hands-on Spring",
    scenario: true,
    title:
      "A single tenant overwhelms your search API. How would you limit it?",
    answer:
      "Set a per-tenant budget using a token bucket. Tokens refill at a chosen rate up to a burst capacity. Each accepted request consumes tokens. Apply the decision atomically in a shared gateway or store when multiple instances serve traffic.",
    followUp: "What does the caller see?",
    reply:
      "Return 429 with Retry-After where possible. Isolate expensive endpoints, measure rejected traffic and define a fallback if the limiter fails.",
  },
];
