export default {
  "happens-before":
    "A guarantee about order and visibility. If one write happens-before another thread reads it, that earlier write cannot be ignored in favor of a superseded value.",
  "type inference":
    "The compiler uses information from arguments, bounds and sometimes the expected result to work out omitted types.",
  "heap pollution":
    "A variable with a generic type refers to data that breaks its type promise. A later read may fail with ClassCastException.",
  "escape analysis":
    "An optimizer examines where a reference can be used. If the object never needs a separate identity, some allocations may be eliminated.",
  JIT: "Just-in-time compilation translates frequently executed bytecode into optimized machine code during a run.",
  TCP: "A transport that delivers an ordered stream of bytes between endpoints. Applications define how to separate messages.",
  "UTF-8":
    "A way of encoding Unicode text into bytes. The reader and writer must agree on how text is encoded.",
  "idempotency key":
    "An ID that stays the same across attempts at one intended operation. The receiver uses it to detect repeats and return the stored result.",
  "Java Memory Model":
    "Java’s rules for what one thread can observe when another thread updates shared data. A successful wait for a worker to finish is one way to make its writes visible.",
  monitor:
    "A lock and waiting mechanism associated with a Java object. Use synchronized on the same object to coordinate access.",
  starvation:
    "One caller keeps waiting while its neighbours make progress. A permanently busy worker pool can leave queued work waiting like this.",
  livelock:
    "Workers keep reacting to one another but get no useful work done. Think of two people repeatedly stepping to the same side of a doorway.",
  "thread dump":
    "A snapshot of a running program’s threads, their states and their current calls. It can tell you who is waiting for whom.",
  atomicity:
    "The guarantee that an operation has one indivisible effect at the level being discussed. For a booking, other callers cannot squeeze between the availability check and the claim.",
  overload:
    "A method with the same name and a different parameter list. Java selects a matching signature at compile time.",
  varargs:
    "A parameter such as int... scores lets the caller supply several values. Inside the method these arrive as an array.",
  bucket:
    "A place where a hash table groups candidates for a key. Equal bucket positions alone do not make two keys equal.",
  iterator:
    "An object that keeps track of where you are while visiting entries, one at a time.",
  "dead letter queue":
    "A place to keep messages that could not be processed after the allowed attempts, so they can be inspected safely.",
  DTO: "Data transfer object. A small structure defining which values cross a boundary, for example an HTTP body containing a copy ID.",
  JPQL: "Jakarta Persistence Query Language. Write queries against entity names and their fields. A persistence provider turns them into database queries.",
  "persistence context":
    "The group of entity objects currently managed together. It can reuse a loaded entity and keep track of pending changes.",
  proxy:
    "An object that sits in front of another object. In Spring, the wrapper may start a transaction before calling your service and commit it afterwards.",
  transaction:
    "A group of related changes that commit together or roll back together on failure. For a loan this can cover both the availability change and the loan record.",
  tokenizer:
    "The part of a language model system that turns input text into numbered pieces and can turn the resulting pieces back into text.",
  MCP: "Model Context Protocol. A common way for an application to discover capabilities such as tools on a connected server.",
  SOLID:
    "Five object design principles about responsibility, extension, substitution, small interfaces and the direction of dependencies.",

  JDK: "Java Development Kit. Includes tools for compiling code and a runtime for running it.",
  JVM: "Java Virtual Machine. Loads and runs compiled Java instructions, manages memory and provides runtime services.",
  JRE: "Java Runtime Environment. The JVM and libraries needed to run programs. Modern applications often ship their own runtime.",
  bytecode:
    "Instructions produced by the Java compiler for the JVM. A .class file contains bytecode.",
  constructor:
    "The setup code used when creating an object. In new Account(500), 500 is passed into the Account constructor.",
  reference:
    "A value that lets Java reach an object. Copying it can give two variables access to the same object.",
  primitive:
    "A basic Java value type, such as int or boolean. It directly represents a value and cannot hold null.",
  immutable:
    "Once created, the value cannot be changed. Calling a String method to replace letters gives you a result without changing the original text.",
  lambda:
    "A short way to supply behaviour. In n -> n + 1, n is the input and the expression on the right gives the output.",
  unboxing:
    "Taking a primitive out of a wrapper object, for example Integer to int. A null wrapper causes NullPointerException here.",
  "type erasure":
    "Java checks most generic constraints at compile time and uses ordinary types in executable bytecode. List<String> and List<Integer> share one runtime class.",
  "O(1)":
    "The amount of work is bounded independently of the input size. It can take more than one instruction.",
  "O(n)":
    "Work can grow in proportion to the number of elements. Scanning every list entry once is an example.",
  "O(log n)":
    "The remaining choices shrink by a fixed factor at a time. Halving 1,024 possibilities takes about ten steps.",
  "race condition":
    "The correctness of a result depends on which action happens first. Two buyers may both think they got the last seat.",
  "happens-before":
    "A Java rule that guarantees earlier effects are visible to a later action, for example a worker’s writes after a caller successfully waits for that worker to finish.",
  CAS: "Compare-and-set. Compare the actual value with the value you expected. Change it only on a match, all in one step.",
  volatile:
    "A Java field modifier with visibility and ordering guarantees between threads. A read followed by a write is still two operations.",
  synchronized:
    "Java uses a lock on an object or class. Only one thread at a time can execute code guarded by the same lock.",
  contention:
    "Several threads compete for the same resource. As more callers arrive, some may wait or have to repeat work.",
  deadlock:
    "Two or more participants wait on each other in a cycle. None can take the step needed to release the others.",
  "thread pool":
    "A group of workers that can handle many submitted tasks over time. A busy pool may queue incoming tasks.",
  latency:
    "Time taken by one operation. For example, a request started at 10 ms and answered at 90 ms took 80 ms.",
  throughput:
    "How much work finishes per unit of time, such as 200 completed requests per second.",
  backpressure:
    "A way for a slower receiver to limit the rate of incoming work so the waiting work cannot grow unchecked.",
  "checked exception":
    "The Java compiler requires the caller to catch it or declare that the method can throw it.",
  "unchecked exception":
    "The compiler allows a method to let this exception escape without declaring it. The caller still needs a plan for failure.",
  "stack trace":
    "A list of method calls leading to an error. Look for the original cause and the first relevant line in your own code.",
  heap: "The shared area of JVM memory for objects and arrays. Unreachable objects can eventually be reclaimed.",
  GC: "Garbage collection. The JVM finds memory it can reuse once objects are no longer reachable.",
  API: "A contract for calling software. It tells the caller what to supply, what can come back and which errors to expect.",
  HTTP: "The request and response protocol used by web clients and servers. A request includes a method and address, and a reply includes a status code.",
  JSON: 'A text format used to exchange values. For example, {"copyId":42} contains a name and a number.',
  "dependency injection":
    "An object receives what it needs from outside, often in its constructor. A test can then supply a fake catalog instead of a real database.",
  bean: "An object created or registered and managed by Spring’s application container.",
  "@Transactional":
    "A Spring annotation describing a transaction boundary. When a call goes through the configured transaction interceptor, related database work can commit or roll back together.",
  JDBC: "Java Database Connectivity. Standard Java interfaces for database connections, SQL commands and reading results.",
  JPA: "Jakarta Persistence. Java’s specification for relating objects to stored data and managing changes. Hibernate implements it.",
  Hibernate:
    "A Java library that implements JPA. It can translate changes to managed objects into SQL statements.",
  "N+1":
    "One query loads a list. Accessing related data then triggers another query per item. Three items can cost four database trips.",
  "foreign key":
    "A column or set of columns that refers to a key in another row. A loan can refer to the student who borrowed the book.",
  "primary key":
    "A table’s chosen unique, non-null identifier for each row. Two different loans need different IDs.",
  "dirty checking":
    "Hibernate notices changes to a managed entity and can send an update when it synchronizes with the database.",
  rollback:
    "Undo the uncommitted changes of a transaction. This cannot undo an external payment already accepted by a bank.",
  "idempotency key":
    "An ID reused for retries of one intended action. A server that supports the key can recognize repeats and return the original outcome.",
  idempotent:
    "Repeating the same request has the same intended effect as doing it once. The replies can differ.",
  backoff:
    "Increase the delay between retries to give a struggling service time to recover.",
  jitter:
    "A little random variation in retry delays. It keeps many clients from all retrying at exactly the same moment.",
  RAG: "Retrieval-augmented generation. Search for relevant evidence first, then provide it to a model along with the question.",
  embedding:
    "A list of numbers representing content. A search system can compare these lists to find related meanings.",
  ChatClient:
    "Spring AI’s interface for preparing a model request and reading its response. Your application still needs to check the result.",
};
