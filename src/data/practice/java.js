export default [
  {
    id: "pool",
    section: "Java output & internals",
    scenario: true,
    title:
      "Why does a string comparison pass in a test but fail on user input?",
    answer:
      "The JVM interns string literals. A compile-time constant concatenation can reference the same pooled object as a literal. Text constructed at runtime need not share that reference. Use equals() for content.",
    followUp: "Predict the two printed values.",
    reply:
      "The first is true because the compiler folds the literals. The second is false because new creates a distinct object.",
    code: 'String a = "Java";\nString b = "Ja" + "va";\nString c = new String(a);\nSystem.out.println(a == b);\nSystem.out.println(a == c);',
  },
  {
    id: "boxing",
    section: "Java output & internals",
    scenario: true,
    title:
      "Why does a comparison of two Integer IDs work for small values only?",
    answer:
      "Boxed values are objects. Certain small integers are cached, so reference identity can accidentally look like numeric equality. Compare values using Objects.equals() when null is allowed.",
    followUp: "What about comparing a null Integer to int zero?",
    reply:
      "Unboxing a null wrapper throws NullPointerException. Define whether missing and zero mean different things before comparing.",
  },
  {
    id: "static",
    section: "Java output & internals",
    title: "Which method is called if a child hides a static method?",
    answer:
      "Static method selection depends on the declared reference type. An overridden instance method uses the runtime object. Use class names for static calls to make the difference obvious.",
    followUp: "Predict the two results.",
    reply:
      "Parent and Child. The variable is declared as Parent, but points to a Child instance.",
    code: 'class Parent {\n  static String type() { return "Parent"; }\n  String name() { return "Parent"; }\n}\nclass Child extends Parent {\n  static String type() { return "Child"; }\n  String name() { return "Child"; }\n}\n// In main:\nParent p = new Child();\nSystem.out.println(p.type());\nSystem.out.println(p.name());',
  },
  {
    id: "access",
    section: "Java output & internals",
    scenario: true,
    title: "Which access modifier keeps a helper inside one package?",
    answer:
      "Omitting an access modifier gives package access. private restricts a member to its enclosing top-level class and its nested types. public exposes it wherever the type is accessible. protected also permits subclass access with extra rules across packages.",
    followUp: "Should every method in a public service be public?",
    reply:
      "No. Expose only the supported operations. Keep internal steps private so callers cannot bypass checks or depend on implementation details.",
  },
  {
    id: "initialization",
    section: "Java output & internals",
    scenario: true,
    title:
      "Why can calling an overridden method from a constructor produce null?",
    answer:
      "The parent constructor runs before the child’s field initializers. Dynamic dispatch can reach a child method while its fields still hold default values. I avoid calling overridable methods during construction.",
    followUp: "What is the initialization order for a new instance?",
    reply:
      "After class initialization, parent instance fields and initializer blocks run before the parent constructor body, then child fields and blocks before the child constructor body.",
  },
  {
    id: "immutable",
    section: "Java output & internals",
    scenario: true,
    title:
      "A read-only report changes when the input list changes. What happened?",
    answer:
      "Collections.unmodifiableList() wraps the original list. Changes through another reference still affect the view. For a snapshot use List.copyOf() when constructing the report.",
    followUp: "Is that a deep copy?",
    reply:
      "No. The elements are still shared. Use immutable elements or copy each mutable element separately.",
    code: "record Report(List<String> titles) {\n  Report { titles = List.copyOf(titles); }\n}",
  },
  {
    id: "equality",
    section: "Java output & internals",
    scenario: true,
    title:
      "A HashSet contains the same logical customer twice. What would you inspect?",
    answer:
      "Verify that equality uses a stable business identity and matches hashCode(). equals() must be reflexive, symmetric, transitive and consistent, and reject null. Default Object equality distinguishes separate instances.",
    followUp: "Is using only a generated database ID always safe?",
    reply:
      "Two transient objects can both have a null ID, and a generated ID may change after insertion. Do not let a key’s identity change inside a set.",
  },
  {
    id: "throw",
    section: "Java output & internals",
    scenario: true,
    title:
      "A catch block loses the original failure. How should you rethrow it?",
    answer:
      "throw raises an exception instance. throws declares possible exceptions in a method signature. When translating exceptions I keep the original as the cause and add safe context at the boundary.",
    followUp: "Which catch block goes first?",
    reply:
      "Catch a specific subtype before its parent. Reversing them makes the subtype catch unreachable. Avoid logging the same failure at every layer.",
    code: 'try {\n  return Files.readString(path);\n} catch (IOException cause) {\n  throw new IllegalStateException("Cannot read catalog", cause);\n}',
  },
  {
    id: "wait",
    section: "Java output & internals",
    scenario: true,
    title:
      "Why is a waiting worker preventing the producer from acquiring its lock?",
    answer:
      "Thread.sleep() pauses without releasing held monitors. Object.wait() releases the monitor on which it is called while waiting, then reacquires it. The caller must own that monitor.",
    followUp: "Why recheck the condition in a loop?",
    reply:
      "A worker can wake up without a usable item, or another consumer can take it first. Prefer a BlockingQueue for a producer and consumer.",
    code: "synchronized (queue) {\n  while (queue.isEmpty()) queue.wait();\n  return queue.remove();\n}",
  },
  {
    id: "threadlocal",
    section: "Java output & internals",
    scenario: true,
    title:
      "A pooled worker logs the previous customer’s request ID. Where do you look?",
    answer:
      "ThreadLocal attaches a value to a thread. Reusing a worker can leave stale context for the next task. Set it at the boundary and remove it in finally.",
    followUp: "Will it automatically follow a CompletableFuture?",
    reply:
      "No. Use explicit context propagation where needed. Avoid passing sensitive information that the worker does not require.",
    code: "requestId.set(id);\ntry { process(); }\nfinally { requestId.remove(); }",
  },
  {
    id: "reduce",
    section: "Java output & internals",
    title: "How do reduce and collect differ?",
    answer:
      "reduce combines values into one result, such as a sum. collect builds a result container using an accumulator and combiner, for example a grouped map. Parallel reductions require an associative operation and a valid identity.",
    followUp: "Why would a parallel sum with identity 10 be surprising?",
    reply:
      "Each partial reduction can start with 10, so the extra value may appear many times. Use zero and add ten once after summing.",
  },
  {
    id: "gc",
    section: "Java output & internals",
    scenario: true,
    title:
      "The API pauses even when database time is low. How do you investigate GC?",
    answer:
      "Correlate JVM pause logs with latency spikes and inspect allocation rate, heap occupancy and CPU. A burst of short-lived objects can cause frequent young collections. Retained objects may push pressure into older regions.",
    followUp: "What do you try before changing collectors?",
    reply:
      "Profile allocations and limit large temporary buffers or duplicate objects. Repeat the workload and compare pauses, throughput and memory rather than judging a single request.",
  },
];
