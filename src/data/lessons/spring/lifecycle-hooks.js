export default {
  id: "lifecycle-hooks",
  topic: "spring",
  group: "Spring Core",
  name: "Bean lifecycle & shutdown",
  title: "When is a bean ready to answer a request?",
  lab: "CoreTest#lifecycle",
  drills: [
    {
      id: "lifecycle-hooks-1",
      section: "Bean lifecycle & shutdown",
      title: "Why can field injection produce null during construction?",
      answer:
        "Spring has to construct the object before it can assign fields. A constructor parameter is available earlier.",
      followUp: "Which approach makes an incomplete instance harder to create?",
      reply:
        "Use required constructor parameters and final fields, plus validation where null is invalid.",
    },
    {
      id: "lifecycle-hooks-2",
      section: "Bean lifecycle & shutdown",
      title:
        "Why did a transactional method called from initialization fail to start a transaction?",
      answer:
        "The object may still be under construction and the call can bypass the transaction proxy. Move the transactional work into another managed service.",
      followUp: "How can startup trigger that service?",
      reply:
        "A runner can call the injected service after initialization. Make repeated startup safe.",
      scenario: true,
    },
    {
      id: "lifecycle-hooks-3",
      section: "Bean lifecycle & shutdown",
      title: "Does Spring automatically clean up every prototype?",
      answer:
        "It creates and initializes prototypes but does not normally manage destruction of each one after handing it out.",
      followUp: "Who closes a prototype that owns a stream?",
      reply:
        "Give the caller an explicit close contract or use an operation-scoped resource in try-with-resources.",
    },
  ],
  related: ["bean-lifecycle"],
  check: [
    "Where does the test first see closed?",
    1,
    ["Inside the constructor", "The context has only begun creation."],
    [
      "After leaving the context try block",
      "Closing the context runs the destruction callback.",
    ],
    ["After each getBean()", "A lookup does not destroy the bean."],
  ],
  body: `The search index loads once and closes a file handle on shutdown. A developer puts everything in the constructor. Then a field supplied by Spring turns out to be null inside that constructor. Follow one instance from creation to shutdown.

## Read the timeline in order

~~~sequence
Construction|created|Constructor parameters have already been resolved. Later field and setter injection has not happened yet.
Initialization|ready|After dependency population, initialization processing invokes PostConstruct. The object can prepare local state.
Shutdown|closed|Closing the context invokes the managed singleton’s destruction callback during an orderly shutdown.
~~~

A constructor is the right place to establish required fields and simple invariants. \`@PostConstruct\` is a callback you can use after dependencies have been supplied. In Boot 3 the annotation comes from \`jakarta.annotation\`. Spring invokes it during creation, usually before the final proxy is available. Being ready as one bean also does not imply that the whole application has started.

## Watch the callbacks instead of guessing

~~~java
static class Index {
    final List<String> events = new ArrayList<>();
    Index() { events.add("created"); }
    @PostConstruct void start() { events.add("ready"); }
    @PreDestroy void stop() { events.add("closed"); }
}
~~~

Compare the two assertions in the exercise. The first runs inside try-with-resources. The second runs after \`context.close()\`. We still have a reference to Index after shutdown, so we can inspect its list. Calling \`new Index()\` yourself records only created unless you invoke the methods yourself.

## Where do post-processors fit?

A BeanFactoryPostProcessor can adjust definition metadata before ordinary beans are created. A BeanPostProcessor receives instances around initialization. One such processor handles lifecycle annotations. Another can return a wrapper that applies extra behavior to future method calls.

When all three initialization styles are configured on distinct methods, the standard order is \`@PostConstruct\`, \`InitializingBean.afterPropertiesSet()\`, then the custom init method. Pick one clear owner for a resource. Calling an external service in every bean initializer can delay startup or turn one slow dependency into a failed deployment.

> Constructor chal gaya matlab object ban gaya. Puri application requests lene ke liye ready hai ya nahi, ye alag sawaal hai.

## Recover from a shutdown surprise

A graceful close can invoke \`@PreDestroy\`. A machine crash cannot promise that callback. Close resources promptly when the operation ends. Save critical work before acknowledging a request. If data lives only in an in-memory list until shutdown, a crash can lose every acknowledged change.`,
};
