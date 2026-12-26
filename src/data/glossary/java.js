// The displayed spelling is the lookup key. Only include unambiguous names.
export const types = {
  Collections:
    "Utility class containing static helpers for collections. The Collection interface is a different type.",
  Vector:
    "A growable list with synchronized methods. Several calls together may still need a shared lock.",
  Stack:
    "An older last-in, first-out collection that extends Vector. ArrayDeque is often simpler for new code.",
  Hashtable:
    "A synchronized key-value table that rejects null keys and values.",
  EnumSet:
    "A set of constants from one enum type. It iterates in the order the constants were declared.",
  Collectors:
    "A utility class with recipes for counting, grouping and collecting stream elements.",
  AtomicReference:
    "Holds one shared reference. A compare-and-set can replace it only when it still refers to the expected object.",
  AtomicBoolean:
    "A boolean holder with operations such as atomically changing false to true if the current value is still false.",
  ForkJoinPool:
    "A pool whose workers can take ready tasks from each other’s queues. Useful when work splits into independent pieces.",
  ForkJoinTask:
    "A task that a fork/join pool can schedule. Its join() method returns the task result or reports failure.",
  RecursiveTask:
    "A ForkJoinTask with a result. Implement compute() to calculate directly or split into smaller tasks.",
  RecursiveAction:
    "A ForkJoinTask for work that does not need to return a result.",
  Phaser:
    "Tracks how many registered participants have arrived in each round. The next round starts when all have arrived.",
  StampedLock:
    "Provides read and write locks and an optimistic read that must be validated before trusting the copied values.",
  ReentrantReadWriteLock:
    "Offers two cooperating locks. Many readers may enter together while a writer needs exclusive access.",
  WeakReference:
    "A link that does not keep its target alive by itself. Check whether get() returned null before using the result.",
  SoftReference:
    "A link the JVM can clear when memory is tight. It does not enforce a predictable cache size.",
  PhantomReference:
    "A reference used with a queue to track reclamation eligibility. Its get() always returns null.",
  ReferenceQueue:
    "A queue from which code can retrieve processed reference objects and clean up related bookkeeping.",
  NoSuchMethodError:
    "The JVM tried to run a compiled call but the matching method could not be found in the loaded code.",
  NoSuchMethodException:
    "A reflective search for a method with the requested name and parameter types failed.",
  ClassCastException:
    "An object cannot be treated as the requested type. Check what actually entered the variable or collection.",
  IllegalMonitorStateException:
    "A thread attempted an operation such as wait() without owning the required monitor.",
  BatchUpdateException:
    "A database driver reports that a batch failed. Its update counts help locate failures, but do not prove a commit.",
  SQLException:
    "A database operation failed. The SQL state and chained errors help identify the cause.",
  DriverManager:
    "Finds a JDBC driver that understands a database URL and asks it to open a connection.",
  ServerSocket:
    "A listening endpoint. Calling accept() gives you a connected Socket for one client.",
  Socket:
    "One end of a network connection. Its streams let the application send and receive bytes.",
  SocketTimeoutException:
    "A socket operation took longer than its configured wait limit. The remote operation may still have happened.",
  HttpClient:
    "Sends HTTP requests and receives responses. A single configured client can be reused across calls.",
  HttpRequest:
    "The description of an HTTP call including its address, method, headers and optional body.",
  ScopedValue:
    "A key with a binding for the duration of an operation. Exiting a nested binding restores the earlier one.",
  String:
    "An immutable sequence of text. Calling name.strip() gives you text with the outer whitespace removed and leaves name unchanged.",
  StringBuilder:
    'A changeable sequence of characters. Use builder.append("A") while constructing text and builder.toString() to finish.',
  Object:
    "The root class of Java objects. A variable of type Object can refer to a String, a list or another object.",
  Integer:
    'An object representing an int. A reference of this type can also be null. Integer.parseInt("42") gives the primitive 42.',
  BigDecimal:
    'A decimal number with explicit precision and rounding choices. For money, new BigDecimal("0.10") preserves the intended decimal value.',
  ArrayList:
    "A list backed by a growable array. items.add(x) creates an entry and items.set(0, x) replaces an existing one.",
  LinkedList:
    "A list of nodes connected in both directions. Finding a position by number may require following many links.",
  CopyOnWriteArrayList:
    "A list whose iterators keep a snapshot. Adding an element copies the array, a cost worth considering when writes are frequent.",
  HashSet:
    "A set using hashing and equality to spot duplicates. Its iteration order is unspecified.",
  TreeSet:
    "A set kept in comparison order. If two values compare as zero, the set treats them as the same entry.",
  LinkedHashSet:
    "A set that normally visits distinct elements in the order you first added them.",
  HashMap:
    "Stores key and value pairs. It uses a hash to narrow the search and compares keys to find a match.",
  TreeMap:
    "A map sorted by key. You can ask for the greatest key at or below a value using floorKey().",
  LinkedHashMap:
    "A map that also links entries in insertion order or, when configured, in order of access.",
  ConcurrentHashMap:
    "A map designed for multiple threads. Methods like merge() can perform a complete read and update for one key atomically.",
  ArrayDeque:
    "A growable queue with two ends. You can insert at one end and remove from either end.",
  PriorityQueue:
    "A queue whose next element is chosen by a comparison rule. Repeated poll() calls retrieve items in priority order.",
  ArrayBlockingQueue:
    "A fixed-size queue. put() waits for free space and take() waits for an item.",
  Optional:
    "An object representing a present value or an empty result. For example, an unsuccessful book lookup can return Optional.empty().",
  LocalDate:
    "A calendar date without a clock time or time zone, such as a birthday.",
  Instant:
    "One moment on the timeline. Two people in different time zones can represent the same instant with different local times.",
  ZonedDateTime:
    "A local date and clock time together with the rules of a particular region.",
  Thread:
    "Java’s class for one path of execution. Calling worker.start() schedules a new thread. Calling worker.join() waits for it to finish.",
  CompletableFuture:
    "A place for one eventual result or failure. You can attach a calculation now and let it run when the value arrives.",
  ThreadPoolExecutor:
    "An executor that runs submitted jobs on workers and manages a queue when workers are occupied.",
  AtomicInteger:
    "Holds one int that threads can update safely with a single operation. For example, seats.compareAndSet(1, 0) changes 1 to 0 only if 1 is still there.",
  AtomicLong:
    "An atomic counter for a long value. A single incrementAndGet() call both adds one and returns that update’s result.",
  LongAdder:
    "A counter that can spread frequent additions across several cells under load. hits.sum() combines them and can miss changes in progress.",
  ReentrantLock:
    "An explicit lock that the owning thread can acquire again. Every successful lock() must have its own unlock().",
  ThreadLocal:
    "Holds a separate value per thread. Reused workers can carry old data into the next request unless you call remove().",
  CountDownLatch:
    "A gate with a countdown. Each countDown() moves it closer to zero. Once at zero, it releases callers waiting in await().",
  CyclicBarrier:
    "A meeting point. Each participant waits in await() until the agreed number arrive, then the group can continue.",
  Semaphore:
    "Limits how many callers may enter at once. Each successful acquire() takes a permit and release() gives one back.",
  ByteBuffer:
    "A sequence of bytes with a position and a limit. flip() prepares the bytes just written for reading.",
  ClassLoader:
    "Finds class definitions for a running application. Two different defining loaders can give the same class name distinct identities.",
  NullPointerException:
    "Java tried to use a missing object. Inspect the reference immediately before the failing dot, or look for unboxing of a null value.",
  IllegalArgumentException:
    "A method received an unacceptable argument. Check the message and the values sent by the caller.",
  InterruptedException:
    "A thread was asked to stop while waiting. Propagate the signal or restore it when ending the work.",
  ExecutionException:
    "A checked wrapper sent by Future.get() when a task fails. Inspect getCause() to find the error inside the task.",
  CompletionException:
    "An unchecked wrapper used by CompletableFuture.join() for a task failure. The underlying error is available through getCause().",
  TimeoutException:
    "A time limit expired. The underlying operation may still be in progress.",
  CancellationException:
    "The result was cancelled. A direct read of that cancelled future raises this error.",
  ConcurrentModificationException:
    "An iterator detected an unexpected change. This can happen in a single thread that edits the collection during iteration.",
  IndexOutOfBoundsException:
    "The requested position is outside the allowed range. For a read, the largest valid list index is size() minus one.",
  UnsupportedOperationException:
    "The type declares this operation but the particular implementation refuses it. For example, List.of() creates a list that refuses additions.",
};
export const interfaces = {
  Spliterator:
    "Visits elements and may give some of the remaining work to a second cursor. Streams can use those splits for parallelism.",
  Collector:
    "Describes how to build, update, merge and finish a result while traversing a stream.",
  Enumeration:
    "An older way to traverse elements using hasMoreElements() and nextElement().",
  ToIntFunction:
    "A function taking one value and returning a primitive int. Call applyAsInt() to use it.",
  DataSource:
    "A source of database connections. Some implementations let requests borrow reusable sessions from a pool.",
  Connection:
    "A handle to a database session. Statements and transaction operations use this handle.",
  PreparedStatement:
    "A SQL command with placeholders. You supply parameter values separately before running it.",
  Statement: "A JDBC object that executes SQL through an open connection.",
  Savepoint:
    "A marker inside a transaction. A rollback to this position can undo later work while keeping earlier changes pending.",
  ResultSet:
    "A cursor over database rows. Call next() to move onto a row before reading its columns.",
  HttpResponse:
    "The status, headers and body received for an HTTP request. The chosen body handler determines the body's Java type.",
  Collection:
    "The common Java interface for groups of elements such as lists, sets and queues. Maps have a different interface.",
  List: "Keeps elements in order and allows duplicates. get(0) asks for the first element. Some implementations refuse changes.",
  Set: "Keeps at most one of each distinct element. Adding a duplicate returns false.",
  Map: "Connects each key to one value. For example, book ID 7 can map to the title Dune.",
  Queue:
    "Holds items awaiting processing. Its implementation decides which item goes next.",
  Deque:
    "A double-ended queue. You can add and remove at both ends. Pronounce it “deck”.",
  Iterator:
    "A cursor for visiting elements. hasNext() checks whether an element remains and next() returns it and advances.",
  Comparator:
    "A comparison rule for two values. Negative means the first comes before the second, zero means a tie, positive means after.",
  Comparable:
    "A type implements this to define its natural ordering using compareTo().",
  Predicate:
    "A rule with a yes or no answer. For example, positive.test(5) could return true.",
  Supplier:
    "A function that takes no argument and produces a value when its get() method is called.",
  Consumer:
    "An action that accepts a value without returning a result, such as printing one line.",
  Runnable:
    "Describes a task with a run() method that returns no value. A thread or an executor can run the task.",
  Callable:
    "Describes a task whose call() method can return a result and throw checked exceptions.",
  Future:
    "A handle for a result that may arrive later. Its get() method waits if needed and returns the result or reports failure.",
  ExecutorService:
    "Accepts work and manages its execution and shutdown. A pool of worker threads is one implementation.",
  BlockingQueue:
    "A queue that can wait for an item or for space. Useful between producers and consumers running at different speeds.",
  Serializable:
    "Marks a class as participating in Java’s object serialization mechanism.",
  AutoCloseable:
    "An object with a close() method that Java can call automatically at the end of try-with-resources.",
};
export const methods = {
  "left.join()":
    "Here left is a ForkJoinTask. Wait for its result and return the subtotal. The pool worker may help execute tasks in the meantime.",
  "left.fork()":
    "Offer this task to the fork/join pool so the current worker or another worker can execute it.",
  "driver.join()":
    "Here driver is a Thread. The caller waits for the delivery thread to finish. The method returns no value.",
  "Thread.join()":
    "An instance method called on a thread, for example worker.join(). The calling thread waits for that thread to finish.",
  "arriveAndDeregister()":
    "Count this participant as arrived for the current phase and remove its obligation to arrive in later phases.",
  "arriveAndAwaitAdvance()":
    "Report an arrival and wait for the phaser to move on. The caller stays registered for the next phase.",
  "trySplit()":
    "Ask a spliterator to give a portion of its remaining elements to a new spliterator. It can return null.",
  "Collectors.teeing()":
    "Feed each element to two collectors and combine their final answers into one result. Available since Java 12.",
  "findFirst()":
    "Return the first available stream element as an Optional. The result is empty when there are no elements.",
  "codePoints()":
    "Visit each Unicode code point of the string as an int. A supplementary character can occupy two UTF-16 positions.",
  "orders.keySet()":
    "A live set of keys from orders. A successful removal through this view removes the corresponding mapping too.",
  "addBatch()":
    "Save the currently bound parameters of a prepared statement as another command for later execution.",
  "executeBatch()":
    "Run the queued SQL commands. A successful batch inside a transaction can still be rolled back before commit.",
  "pool.getConnection()":
    "Ask the pool for a database session. If all slots are busy the caller may have to wait.",
  "accept()":
    "On ServerSocket, wait for a connection and return a new connected Socket for the client.",
  "readLine()":
    "Read a line of text. A sender may need to finish and flush a line before a waiting reader can return.",
  "sendAsync()":
    "Submit an HTTP request and get a CompletableFuture for the eventual response. Check the HTTP status when it arrives.",
  "thread.join()":
    "Wait for the Thread named thread to finish. The caller pauses here. This method has no return value.",
  "writer.join()":
    "Wait for the writer thread to end. If the caller holds a lock that the writer needs, release that lock before waiting.",
  "String.join()":
    "Build a String by putting a separator between values. This method combines text and has nothing to do with waiting for a thread.",
  "Thread.sleep(100)":
    "Ask the calling thread to pause for 100 milliseconds. Scheduling can delay its actual return, and held monitors stay locked.",
  "map.get(key)":
    "Ask the map for the value attached to this key. Some maps allow a stored null as well as returning null for an absent key.",
  "map.containsKey(key)":
    "True if this key is present, including a key whose stored value is null.",
  "worker.interrupt()":
    "Request interruption. Some waits respond by throwing InterruptedException. CPU work can check the interrupt flag.",
  "worker.join(100)":
    "Wait up to about 100 milliseconds for the thread to end. Check worker.isAlive() before assuming it has finished.",
  "System.out.println()":
    "Print a line to standard output. The version with no argument starts a new line without printing any text.",
  "future.cancel(true)":
    "Request cancellation. On a CompletableFuture this changes its completion state but does not interrupt a running supplier.",

  "worker.join()":
    "Called on a Thread. The caller waits for this worker to finish. It returns no value and can throw InterruptedException.",
  "worker.start()":
    "Ask Java to start the Thread. The caller can continue while the new thread runs its task.",
  "worker.run()":
    "An ordinary method call on a platform thread object. The task executes on the caller without starting another thread.",
  "future.get()":
    "Wait for a result. On task failure this method reports a checked ExecutionException. Waiting can be interrupted.",
  "future.join()":
    "Wait for the CompletableFuture result. A failed calculation normally throws an unchecked CompletionException. This is different from joining a Thread.",
  "seats.get()":
    "Read the current integer. Another thread may change the counter immediately after the read.",
  "seats.compareAndSet(1, 0)":
    "If the current count is 1, write 0 and return true in one atomic step. Otherwise leave the count alone and return false.",
  "counter.incrementAndGet()":
    "Atomically add one to the counter and return the new value.",
  "hits.increment()":
    "Add one visit to a LongAdder. This method does not return the new total.",
  "hits.sum()":
    "Add the current LongAdder cells. Concurrent updates can race with this reading.",
  "hashCode()":
    "Return a number used to narrow down a lookup. Equal objects must have equal hash codes. Unequal objects may share a hash code.",
  "equals()":
    "Ask whether two objects should count as equal. A String compares its characters. A class that inherits Object’s default uses identity.",
  "Thread.sleep()":
    "Pause the calling thread for the supplied duration. This does not release locks it holds or guarantee that any particular worker runs.",
  "Thread.interrupted()":
    "Read and clear the current thread’s interrupt status.",
  "worker.isInterrupted()":
    "Read the interrupt status of the named worker without clearing it.",
  "wait()":
    "Called on a monitor the thread owns. It releases that monitor while waiting and reacquires it before the call returns.",
  "notify()":
    "Signal one waiter on this object’s monitor. The signalling thread still owns the lock until it releases it.",
  "notifyAll()":
    "Signal all waiters on this monitor. Each must acquire it again and recheck the condition.",
  "thenApply()":
    "Transform one successful result. For example, convert a number to display text.",
  "thenCombine()":
    "Use two successful results together, for example by adding a price and a delivery fee.",
  "thenCompose()":
    "Follow a second future returned by a function of the first result. This avoids a future inside another future.",
  "getCause()":
    "Read the underlying exception, if any. Useful when a library wraps the original problem in another exception.",
};
