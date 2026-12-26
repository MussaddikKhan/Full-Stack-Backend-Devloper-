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
    "When does the Index object record the word closed?",
    1,
    ["Inside the constructor", "The context has only begun creation."],
    [
      "When the application context closes normally",
      "Closing the context runs the destruction callback.",
    ],
    ["After each getBean()", "A lookup does not destroy the bean."],
  ],
  body: `The library has 10,000 books. On startup we want to build a small index so a title search is fast. We have an Index object. We have a Catalog object. Yet the first attempt to read the catalog throws a NullPointerException. At what instant did we try to use it?

## An object has to exist before Spring can set a field

~~~java
class Index {
    @Autowired Catalog catalog;

    Index() {
        System.out.println(catalog.title(7));
    }
}
~~~

Imagine you are Spring. To assign the field you need the Index instance. To get that instance you must let Java finish its constructor. But the constructor tries to use the field first. A Java reference field starts out null. Execution stops right there.

Move Catalog into the constructor parameter list. Spring must now obtain the catalog **before calling the constructor**. The parameter can be used immediately. This is one practical reason to use constructor injection for required inputs.

What about the index itself? Building it might read thousands of rows. Creating the object and loading those rows are different responsibilities. A small initial check might belong in a callback after injection. Loading a large index deserves a decision about how long startup may take and what readers see if loading fails.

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

While the context is running, the list contains **created, ready**. After \`context.close()\` it contains **created, ready, closed**. Why is the last entry visible? Closing a context is a lifecycle event. It does not erase every Java reference to its beans. We still have a reference to Index after shutdown, so we can inspect its list. Calling \`new Index()\` yourself records only created unless you invoke the methods yourself.

## Where do post-processors fit?

A BeanFactoryPostProcessor can adjust definition metadata before ordinary beans are created. A BeanPostProcessor receives instances around initialization. One such processor handles lifecycle annotations. Another can return a wrapper that applies extra behavior to future method calls.

When all three initialization styles are configured on distinct methods, the standard order is \`@PostConstruct\`, \`InitializingBean.afterPropertiesSet()\`, then the custom init method. Pick one clear owner for a resource. Calling an external service in every bean initializer can delay startup or turn one slow dependency into a failed deployment.

> Constructor chal gaya matlab object ban gaya. Puri application requests lene ke liye ready hai ya nahi, ye alag sawaal hai.

## Can the library open while the index is loading?

Suppose loading takes 40 seconds. The status page returns 200 after two seconds. At second three a reader searches for Dune and gets an empty list. They have just been told the book does not exist.

One choice is to delay readiness until the first complete index has loaded. Another is to serve searches from the database while building a new index separately. When the new index is complete, replace the old reference safely in one operation. Clearing the live index and refilling it entry by entry exposes a partial catalog to readers.

Which would you pick? If there is no fallback and an empty result could mislead a user, withhold readiness or return a clear temporary error. If the database can handle the extra traffic, the fallback keeps the library usable. The duration of a callback alone tells you very little about that choice.

## Recover from a shutdown surprise

A graceful close can invoke \`@PreDestroy\`. A machine crash cannot promise that callback. Close resources promptly when the operation ends. Save critical work before acknowledging a request. If data lives only in an in-memory list until shutdown, a crash can lose every acknowledged change.`,
};
