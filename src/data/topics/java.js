export default [
  {
    id: "jvm",
    section: "Language & OOP",
    title: "How do the JDK, JVM and JRE fit together?",
    answer:
      "I use the JDK to write and compile Java. The compiler produces bytecode. The JVM runs it, and the runtime includes the libraries it needs. JRE is the name for that runtime environment.",
    followUp: "Will Java 17 bytecode run on Java 11?",
    reply:
      "No. The older JVM cannot read that class version. Compile with --release 11 if the code and APIs support it.",
  },
  {
    id: "encapsulation",
    section: "Language & OOP",
    title: "How would you explain encapsulation?",
    answer:
      "I keep data and the rules for changing it together. A wallet could keep its balance private and offer a withdraw method. That method checks the amount before changing the balance.",
    followUp: "Why avoid a public setter?",
    reply:
      "A setter that accepts any balance lets callers bypass the withdrawal rules. In a real wallet, the database also needs to protect concurrent updates.",
  },
  {
    id: "dispatch",
    section: "Language & OOP",
    title: "What is runtime polymorphism?",
    answer:
      "I can call the same method on different objects through a shared interface. Java picks the implementation from the actual object at runtime.",
    followUp: "Where could you use Strategy?",
    reply:
      "For different fee rules, I could pass a FeePolicy into checkout. A flat fee and a percentage fee each implement fee. Adding a policy would leave checkout unchanged.",
    code: "interface FeePolicy { int fee(int cents); }\nFeePolicy flat = cents -> 10;\nSystem.out.println(flat.fee(500)); // 10",
  },
  {
    id: "overload",
    section: "Language & OOP",
    title: "How does overloading differ from overriding?",
    answer:
      "Overloading gives one name several parameter lists. The compiler picks a signature using declared types. Overriding replaces an inherited instance method. At runtime the actual object chooses that implementation.",
    followUp: "Can I overload just by changing the return type?",
    reply:
      "No. The method name and parameter types would still be identical. Static methods are hidden rather than dynamically overridden.",
  },
  {
    id: "contract",
    section: "Language & OOP",
    title: "Interface or abstract class for a payment provider?",
    answer:
      "I would define a PaymentProvider interface for the operations callers need. An abstract class is useful when a family of implementations really shares state and initialization. Java allows one class parent and multiple interfaces.",
    followUp: "Two interfaces provide the same default method. What now?",
    reply:
      "When unrelated defaults conflict, the implementing class must override the method. It can delegate explicitly to one interface using InterfaceName.super.method().",
  },
  {
    id: "pass",
    section: "Language & OOP",
    scenario: true,
    title: "Why did a helper change my list but fail to replace it?",
    answer:
      "Java passes a copy of each argument value. For an object that value is a reference. Both references initially point at the same list, so adding an element is visible. Reassigning the parameter only changes the local copy.",
    followUp: "What remains in the caller’s initially empty list?",
    reply: "Just A. Return the replacement if the caller needs the new list.",
    code: 'void edit(List<String> names) {\n  names.add("A");\n  names = new ArrayList<>();\n  names.add("B");\n}',
  },
  {
    id: "final",
    section: "Language & OOP",
    title: "What does final protect?",
    answer:
      "A final variable can be assigned once. A final method cannot be overridden and a final class cannot be extended. A final list reference can still point at a changing list.",
    followUp: "How is finally different?",
    reply:
      "A finally block runs when control leaves try or catch under normal JVM execution. Avoid returning from it because that can hide an exception.",
  },
  {
    id: "string",
    section: "Language & OOP",
    title: "What prints when you compare two strings?",
    answer:
      "For objects, == checks whether both references point to the same object. Calling a.equals(b) on a String checks the characters.",
    followUp: "Predict both lines before running the code.",
    reply:
      "The first prints false because new creates two objects. The second prints true because the text matches.",
    code: 'String a = new String("Java");\nString b = new String("Java");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));',
  },
  {
    id: "concat",
    section: "Language & OOP",
    scenario: true,
    title: "A loop builds a huge CSV. Why is it slow?",
    answer:
      "Each repeated string concatenation can copy the growing prefix. A StringBuilder lets one thread append to a reusable buffer. For a huge file I would write rows to a buffered writer as I go.",
    followUp: "Is StringBuffer better?",
    reply:
      "It synchronizes individual operations. A local builder avoids sharing and locking. Neither handles CSV escaping for me.",
  },
  {
    id: "record",
    section: "Language & OOP",
    title: "When would you use a Java record?",
    answer:
      "A record is a compact way to carry values. Java creates the constructor, accessors, equals(), hashCode() and toString(). I could use one for a book summary.",
    followUp: "Can a record contain a mutable list?",
    reply:
      "Yes. Its field reference is final but the list contents can still change. Make a defensive copy with List.copyOf() when needed.",
    code: 'record Book(long id, String title) {}\nvar book = new Book(1, "Dune");\nSystem.out.println(book.title());',
  },
  {
    id: "sealed",
    section: "Language & OOP",
    title: "What does a sealed type add in Java 17?",
    answer:
      "It limits direct subtypes to an explicit family. A payment result could permit Success, Declined and Pending. Callers can see the possible direct outcomes when reading the type.",
    followUp: "Must every child be final?",
    reply:
      "Each permitted direct subclass must continue the restriction with sealed, end it with final, or reopen extension with non-sealed. Records are implicitly final.",
  },
  {
    id: "money",
    section: "Language & OOP",
    scenario: true,
    title: "Why does a wallet show 0.30000000000000004?",
    answer:
      "Binary floating point cannot store many decimal fractions exactly. I would use integer minor units with a currency or BigDecimal built from decimal text. State the scale and rounding rule when converting.",
    followUp: "Does 2.0 equal 2.00 in BigDecimal?",
    reply:
      "compareTo() returns zero. equals() also checks scale and returns false, which matters in a HashMap.",
    code: 'var amount = new BigDecimal("0.10")\n    .add(new BigDecimal("0.20"));',
  },
  {
    id: "collections",
    section: "Collections & generics",
    title: "When do you choose List, Set or Map?",
    answer:
      "List keeps a sequence and allows repeats. Set represents membership without duplicates. Map looks up a value by key. I might use a list of orders, a set of permissions and a map of accounts by ID.",
    followUp: "Does a Set preserve arrival order?",
    reply:
      "LinkedHashSet does. HashSet makes no such promise. TreeSet orders elements by comparison.",
  },
  {
    id: "lists",
    section: "Collections & generics",
    title: "ArrayList or LinkedList for a work queue?",
    answer:
      "ArrayList offers fast indexed access and amortized constant-time appends. LinkedList must walk to an index. For adding at one end and removing from the other I would usually use ArrayDeque.",
    followUp: "When is linked insertion cheap?",
    reply:
      "When I already hold an iterator at the right place. Finding that place can still take linear time.",
  },
  {
    id: "hash",
    section: "Collections & generics",
    title: "How does a HashMap find a value?",
    answer:
      "It uses the key’s hash to narrow the search to a bucket. When keys share a bucket, it compares keys for equality. A lookup usually takes constant time.",
    followUp: "Why override hashCode() with equals()?",
    reply:
      "Equal keys must have the same hash. Otherwise a lookup using an equal object could search the wrong bucket. Avoid changing fields used in a key’s hash after insertion.",
  },
  {
    id: "key",
    section: "Collections & generics",
    scenario: true,
    title: "Why did a key disappear from a HashMap after an edit?",
    answer:
      "If a field used in hashCode() changes after insertion, lookup may search a different bucket. The entry still exists but the new hash may never match it. I choose a stable immutable identifier as the key.",
    followUp: "Does a hash collision imply equality?",
    reply:
      "No. Different keys may share a hash. In OpenJDK 17 a crowded bucket can become a tree once the table is large enough. Equal keys must always have equal hashes.",
  },
  {
    id: "iterator",
    section: "Collections & generics",
    scenario: true,
    title: "Removing inactive users during a loop sometimes fails. Why?",
    answer:
      "An enhanced for loop uses an iterator. Structural edits through the list can invalidate that iterator and trigger ConcurrentModificationException. Use removeIf() on a mutable list or the iterator’s own remove() method.",
    followUp: "Does fail-fast guarantee thread safety?",
    reply:
      "No. Detection is best effort. A CopyOnWriteArrayList iterator sees a snapshot, useful for frequent reads and rare edits.",
    code: "users.removeIf(user -> !user.active());",
  },
  {
    id: "ordering",
    section: "Collections & generics",
    title: "Comparable or Comparator for sorting books?",
    answer:
      "Comparable defines a natural order on the type itself. Comparator lets a caller supply another order, such as title followed by ID.",
    followUp: "Why add the ID?",
    reply:
      "It breaks ties. A TreeSet treats a comparison result of zero as a duplicate, even if two objects have different IDs.",
    code: "var byTitle = Comparator.comparing(Book::title)\n    .thenComparingLong(Book::id);",
  },
  {
    id: "generics",
    section: "Collections & generics",
    title: "What problem do generics solve?",
    answer:
      "A List<Book> lets the compiler reject an accidental String insertion. Most type arguments are erased in bytecode, so a running list usually cannot tell you its element type.",
    followUp: "Why is List<Integer> incompatible with List<Number>?",
    reply:
      "Otherwise a caller could insert a Double into an integer list. To read numbers from either list use List<? extends Number>.",
  },
  {
    id: "pecs",
    section: "Collections & generics",
    title: "Explain PECS with a copy method.",
    answer:
      "Producer extends, consumer super. I read T values from a source that may hold a subtype and write them to a destination that accepts T or a broader type.",
    followUp: "Can I add 3 to List<? extends Number>?",
    reply:
      "No. The actual list might be a List<Double>. Read a Number from it instead.",
    code: "static <T> void copy(List<? extends T> src,\n                     List<? super T> dst) {\n  for (T value : src) dst.add(value);\n}",
  },
  {
    id: "exceptions",
    section: "Exceptions, streams & lambdas",
    title: "When do you catch an exception?",
    answer:
      "I catch an exception where I can recover or translate it into a useful response. Java requires me to catch or declare checked exceptions such as IOException. Runtime exceptions are unchecked.",
    followUp: "What happens if reading a file fails?",
    reply:
      "A try-with-resources block closes the open reader even if reading fails. Let the caller handle the error if only the caller knows whether to retry.",
  },
  {
    id: "suppressed",
    section: "Exceptions, streams & lambdas",
    scenario: true,
    title: "A file read fails and close also fails. Which error survives?",
    answer:
      "With try-with-resources the read error is primary. The close error is attached as a suppressed exception. I keep the original cause when adding context so diagnostics survive.",
    followUp: "What if several resources were opened?",
    reply:
      "Java closes successfully opened resources in reverse order. Inspect getSuppressed() when investigating cleanup failures.",
  },
  {
    id: "lambda",
    section: "Exceptions, streams & lambdas",
    title: "What is a functional interface?",
    answer:
      "It has one abstract method after accounting for inherited signatures and public Object methods. A lambda supplies that behavior. Predicate tests a value, Function transforms it and Consumer performs an action.",
    followUp: "Can a lambda change a local counter?",
    reply:
      "A captured local variable must be final or effectively final. Use a reduction to count matching items instead of mutating outside state.",
  },
  {
    id: "streams",
    section: "Exceptions, streams & lambdas",
    title: "How do you filter a list with streams?",
    answer:
      "A stream describes a series of operations. filter() keeps the matching elements, map() transforms each of them and toList() collects the results.",
    followUp: "What does the example return?",
    reply:
      "It returns [4, 8]. Only 2 and 4 pass the test. The original list stays unchanged. In Java 17, the list from Stream.toList() is unmodifiable.",
    code: "var result = List.of(1, 2, 3, 4).stream()\n    .filter(n -> n % 2 == 0)\n    .map(n -> n * 2)\n    .toList();",
  },
  {
    id: "flatmap",
    section: "Exceptions, streams & lambdas",
    title: "When does flatMap() help?",
    answer:
      "Mapping orders to their lines produces a stream of lists. flatMap() turns each order into a stream of lines and joins those streams into a single sequence.",
    followUp: "Can I reuse a stream after count()?",
    reply:
      "No. Create another stream from the collection. Intermediate operations run lazily as the terminal operation requests values.",
    code: "var lines = orders.stream()\n    .flatMap(order -> order.lines().stream())\n    .toList();",
  },
  {
    id: "duplicate",
    section: "Exceptions, streams & lambdas",
    scenario: true,
    title: "Why does collecting invoices into a map throw Duplicate key?",
    answer:
      "Two invoices can belong to the same customer. The two-argument toMap() collector cannot decide which value to keep. Choose the rule first. For totals I would add amounts, assuming one currency.",
    followUp: "What if the UI needs every invoice?",
    reply:
      "Use groupingBy(Invoice::customerId) to retain the list for each customer.",
    code: "var totals = invoices.stream().collect(\n    Collectors.toMap(Invoice::customerId,\n        Invoice::amount, BigDecimal::add));",
  },
  {
    id: "optional",
    section: "Exceptions, streams & lambdas",
    scenario: true,
    title: "Why is the fallback database query running on cache hits?",
    answer:
      "Java evaluates the argument to orElse() before calling the method. orElseGet() accepts a supplier and runs it only when the Optional is empty.",
    followUp: "When would you return Optional?",
    reply:
      "For a single result that may legitimately be absent, such as a book by ISBN. An empty list is usually clearer for a multi-result search.",
    code: "Book book = cache.find(id)\n    .orElseGet(() -> repository.load(id));",
  },
  {
    id: "parallel",
    section: "Exceptions, streams & lambdas",
    scenario: true,
    title: "A parallel stream slows down an API. What would you check?",
    answer:
      "I would measure per-item cost and how much time is spent waiting. Splitting small jobs costs time, and blocking I/O can tie up shared workers. I would compare sequential execution and a bounded executor for remote calls.",
    followUp: "Why avoid appending to a shared ArrayList?",
    reply:
      "Concurrent writes can lose data. Collect results through the stream so workers can combine partial results safely.",
  },
  {
    id: "heap",
    section: "JVM & concurrency",
    title: "How do stack, heap and garbage collection fit together?",
    answer:
      "Each thread has a stack of active calls with local values and references. Objects generally live on the shared heap. The garbage collector can reclaim objects unreachable from live roots such as active threads and static fields.",
    followUp: "StackOverflowError or OutOfMemoryError?",
    reply:
      "Deep recursion may exhaust the call stack. Retaining too many objects can exhaust heap memory. Other memory areas can run out too.",
  },
  {
    id: "leak",
    section: "JVM & concurrency",
    scenario: true,
    title:
      "Memory keeps growing despite garbage collection. Where do you look?",
    answer:
      "A growing static map, unremoved listener or thread-local value may still reference objects. I would compare live heap after collection under steady load and inspect retained paths in a protected heap dump.",
    followUp: "How would you fix a cache leak?",
    reply:
      "Bound the cache size and lifetime, then repeat the same workload. Verify the live heap stabilizes and watch the hit rate.",
  },
  {
    id: "increment",
    section: "JVM & concurrency",
    title: "Why can count++ lose updates?",
    answer:
      "Two threads can read the same count, add one separately and write back the same result. Starting at 5, both could write 6.",
    followUp: "Would volatile fix this?",
    reply:
      "Volatile helps threads see writes but does not make the whole increment atomic. For a shared in-memory counter, AtomicInteger.incrementAndGet() performs one atomic update.",
  },
  {
    id: "visibility",
    section: "JVM & concurrency",
    title: "How do synchronized and volatile differ?",
    answer:
      "Volatile makes a write visible to subsequent reads of that field and orders surrounding memory operations. synchronized also gives exclusive access to code guarded by the same monitor.",
    followUp: "When is a volatile flag enough?",
    reply:
      "A worker can poll one stop flag. A check followed by a balance update needs a stronger atomic operation or a common lock.",
  },
  {
    id: "deadlock",
    section: "JVM & concurrency",
    scenario: true,
    title: "Two wallet threads are waiting on each other. How do you fix it?",
    answer:
      "One holds A and waits for B. The other holds B and waits for A. I would confirm the cycle with a thread dump and acquire both locks in ascending wallet ID order everywhere.",
    followUp: "Will synchronized protect separate servers?",
    reply:
      "No. Across instances I would coordinate through database transactions and take row locks in the same order.",
  },
  {
    id: "concurrent",
    section: "JVM & concurrency",
    scenario: true,
    title:
      "Two requests both see a missing cache entry. How do you avoid duplicate local computation?",
    answer:
      "I would use ConcurrentHashMap.computeIfAbsent() for a short, side-effect-free computation. A separate containsKey() and put can race even on a thread-safe map.",
    followUp: "What if loading takes seconds?",
    reply:
      "Avoid blocking a map computation on network I/O. Coordinate one in-flight future per key, remove failed entries and bound waiting time. This only coordinates one process.",
  },
  {
    id: "executor",
    section: "JVM & concurrency",
    title: "Runnable, Callable, Future and ExecutorService in one example?",
    answer:
      "A report job that returns nothing can be a Runnable. A Callable can return a file name and throw checked exceptions. An executor schedules it and returns a Future for completion, cancellation or the result.",
    followUp: "What happens on Future.get()?",
    reply:
      "It waits for completion unless interrupted or a chosen timeout expires. Handle ExecutionException by inspecting its cause and shut down executors you own.",
  },
  {
    id: "futures",
    section: "JVM & concurrency",
    scenario: true,
    title:
      "A page needs price and stock from two APIs. How would you combine them?",
    answer:
      "If independent, start two CompletableFuture calls on an executor sized for that workload. Combine their values with thenCombine(). Set client timeouts and decide whether missing stock should fail the page or show unknown.",
    followUp: "Does orTimeout() cancel the actual HTTP request?",
    reply:
      "It completes the future exceptionally. The underlying work can continue. Set time limits on the client itself.",
    code: "var price = CompletableFuture.supplyAsync(api::price, pool);\nvar stock = CompletableFuture.supplyAsync(api::stock, pool);\nvar view = price.thenCombine(stock, View::new)\n    .orTimeout(500, TimeUnit.MILLISECONDS);",
  },
  {
    id: "virtual",
    section: "JVM & concurrency",
    title: "Would virtual threads make a Java 17 service faster?",
    answer:
      "Virtual threads became final in Java 21. After upgrading, they can help handle many concurrent tasks that spend time waiting on I/O. They do not make a CPU-heavy calculation cheaper.",
    followUp: "What still needs a limit?",
    reply:
      "Database connections and downstream request rates. A cheap thread can still hold an expensive resource.",
  },
];
