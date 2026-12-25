import { javaRoadmap } from "./lessons/java/roadmap.js";
// Each option includes feedback for that specific misconception.
export const checks = {
  ...Object.fromEntries(
    javaRoadmap.filter((l) => l.check).map((l) => [l.id, l.check]),
  ),
  workshop: [
    "The loan insert fails after the conditional update. What should a new transaction see?",
    1,
    [
      "An unavailable copy and no loan",
      "That would mean the claim committed without the insert. The transaction should cover both writes.",
    ],
    [
      "An available copy and no loan",
      "Rollback undoes the claim. Read the state in a fresh transaction to verify it.",
    ],
    [
      "A saved loan with no borrower",
      "The lab requires a borrower at the persistence boundary. The insert fails.",
    ],
  ],
  runtime: [
    "You edit Wallet.java and run java Wallet without recompiling. What runs?",
    1,
    [
      "The edited source",
      "The launcher received a class name. It does not look for a newer source file in this mode.",
    ],
    [
      "The existing Wallet.class",
      "The .class file still contains the old instructions. Run javac Wallet.java to update it.",
    ],
    [
      "The compiler always runs first",
      "Source-file launch uses java Wallet.java. That is a different command.",
    ],
  ],
  values: [
    "You pass a long balance of 500 into remaining(balance, 120) and ignore its return. What is balance afterwards?",
    0,
    [
      "500",
      "A copy of the primitive was passed. Assign the result to keep the new value.",
    ],
    ["380", "380 is the returned value. The caller did not store it."],
    [
      "0",
      "Leaving a method discards its local frame. It does not clear the caller’s variables.",
    ],
  ],
  objects: [
    "Wallet b = a. Calling b.debit(100) succeeds. What does a see?",
    2,
    [
      "Its old balance",
      "No second wallet was constructed. The two references reach the same object.",
    ],
    [
      "A null reference",
      "Copying a reference leaves the original reference valid.",
    ],
    [
      "The reduced balance",
      "Both references identify one wallet. Follow the object, not the variable names.",
    ],
  ],
  polymorphism: [
    "An Object variable holds a FlatFee. Overloads accept Object or FlatFee. Which signature is chosen?",
    0,
    [
      "Object",
      "Overload resolution uses the declared argument type at compile time.",
    ],
    [
      "FlatFee",
      "The runtime object selects an override after a signature is chosen. It does not select an overload.",
    ],
    ["Both", "A single method signature is selected for this call."],
  ],
  strings: [
    'Two separate new String("Java") objects are compared. Which result is true?',
    1,
    ["a == b", "Each new expression creates a different object."],
    [
      "a.equals(b)",
      "String implements character-sequence equality. The letters match.",
    ],
    ["Neither", "The identities differ but the text is equal."],
  ],
  collections: [
    "Keep unique book IDs in the order students first viewed them. Which collection?",
    2,
    [
      "HashSet",
      "It removes duplicates but makes no promise about iteration order.",
    ],
    [
      "TreeSet",
      "It orders by a comparison rule, which can rearrange first appearances.",
    ],
    [
      "LinkedHashSet",
      "It combines membership with insertion order. Adding an existing ID again does not move it.",
    ],
  ],
  hashing: [
    "Two distinct keys choose the same HashMap bucket but are not equal. How many entries remain after both puts?",
    1,
    [
      "One",
      "Sharing a bucket is not key equality. An equal key would replace the value.",
    ],
    [
      "Two",
      "Both keys can coexist in the bucket. Equality distinguishes the right entry.",
    ],
    ["Zero", "Hash collisions are supported during ordinary insertion."],
  ],
  generics: [
    "A method receives List<? extends Number>. What is always type-safe for a nonempty list?",
    0,
    [
      "Reading an element as Number",
      "Every permitted element type is a Number subtype.",
    ],
    [
      "Adding Integer.valueOf(1)",
      "The actual list might hold only Double values.",
    ],
    [
      "Reading an element as Integer",
      "The unknown type could be Double. Widen the result to Number.",
    ],
  ],
  errors: [
    "A read fails, then close fails in try-with-resources. What is the primary error?",
    1,
    ["The close failure", "The cleanup failure is attached as suppressed."],
    [
      "The original read failure",
      "The first failure stays primary. Inspect getSuppressed() for cleanup errors.",
    ],
    [
      "No error",
      "Automatic cleanup handles resource release, not all failures.",
    ],
  ],
  lambdas: [
    "Which interface represents a check that takes one Book and returns true or false?",
    2,
    ["Supplier<Book>", "A supplier provides a book without an input."],
    ["Consumer<Book>", "A consumer accepts a book but returns no value."],
    [
      "Predicate<Book>",
      "Its test method takes the book and returns a boolean.",
    ],
  ],
  streams: [
    "For [100, -20, 50, 0], keep positives, subtract 5 from each retained value and sum. What is the answer?",
    0,
    [
      "140",
      "95 + 45 = 140. The negative number and zero never reach the mapping step.",
    ],
    [
      "145",
      "That subtracts the fee once. The mapping step runs on both retained values.",
    ],
    ["150", "That is the sum before subtracting fees."],
  ],
  memory: [
    "A static map still holds every generated report. Why can the heap keep growing?",
    1,
    [
      "GC is disabled whenever a static field exists",
      "The collector can still reclaim unrelated unreachable objects.",
    ],
    [
      "The map still reaches the reports",
      "The collector sees a live path to the payload. Bound the map or retire obsolete entries.",
    ],
    [
      "Every method frame is retained forever",
      "Completed calls normally release their frames. The map can outlive them.",
    ],
  ],
  threads: [
    "You call worker.run() directly inside main. Where does the task run?",
    2,
    [
      "A fresh worker",
      "Calling start is what schedules a new thread of execution.",
    ],
    [
      "The common pool",
      "Calling run directly does not submit the job to any pool.",
    ],
    [
      "The calling main thread",
      "It is a regular method call. Compare Thread.currentThread().getName() before and inside it.",
    ],
  ],
  races: [
    "Both threads read the same volatile count of 4, then independently add one and write. What final value is possible?",
    0,
    [
      "5",
      "Both computed 5 before writing. Volatile visibility does not combine the read and write.",
    ],
    [
      "Only 6",
      "That would require both increments to be atomic or serialized.",
    ],
    [
      "8",
      "The operation adds one to each observed value. It does not combine two observed counts.",
    ],
  ],
  locks: [
    "A owns lock 1 and needs 2. B owns lock 2 and needs 1. What removes this cycle?",
    1,
    [
      "Pause both while holding a lock",
      "Sleeping does not release the locks they own.",
    ],
    [
      "Acquire locks in a consistent order",
      "Both requests compete for lock 1 first, so the loser cannot already hold lock 2.",
    ],
    [
      "Add more workers",
      "Other workers cannot release the locks held in the existing cycle.",
    ],
  ],
  async: [
    "Two independent calls need 200 and 300 ms. Started together with free workers, what is the best rough elapsed time?",
    2,
    ["100 ms", "The slower call must still complete."],
    [
      "500 ms",
      "That is the sum for serial work. Independent tasks can overlap.",
    ],
    [
      "300 ms plus overhead",
      "The slower branch defines the critical path when both results are required.",
    ],
  ],
  io: [
    "Which change keeps a file import bounded as record count grows?",
    0,
    [
      "Write small batches and release them",
      "Only a bounded group remains in memory if the parser and persistence context release references too.",
    ],
    [
      "Stream every row into toList()",
      "The final list retains every row, even if reading was lazy.",
    ],
    [
      "Use a set of every unique ID",
      "If most IDs differ, that set grows with the file.",
    ],
  ],
  modern: [
    "The interview requires Java 8 and a mutable result list. What should you choose?",
    1,
    [
      "Stream.toList()",
      "This method arrived later and returns an unmodifiable list.",
    ],
    [
      "Collectors.toCollection(ArrayList::new)",
      "This explicitly requests a mutable ArrayList and is available in Java 8.",
    ],
    [
      "List.of(...)",
      "That factory arrived in Java 9 and creates an unmodifiable list.",
    ],
  ],
  container: [
    "Two requests call a singleton service. Where should the current member ID normally live?",
    0,
    [
      "A request-specific argument",
      "Each invocation receives its own input. Keep shared service state independent of the caller.",
    ],
    [
      "A shared instance field",
      "A second request can overwrite it while the first still needs it.",
    ],
    [
      "A static field",
      "Static state shares the same user data even more broadly.",
    ],
  ],
  http: [
    "The JSON is valid, the member is authenticated, but the copy was already borrowed. Which response fits?",
    2,
    ["400", "The input is well formed and the ID is valid."],
    ["401", "Authentication already succeeded."],
    ["409", "The operation conflicts with the current state of the copy."],
  ],
  security: [
    "A valid token belongs to A. The URL asks for B’s wallet. What must happen before returning the balance?",
    1,
    [
      "Only verify token expiry",
      "That addresses token validity. The requested resource still needs authorization.",
    ],
    [
      "Verify ownership or delegated access",
      "A valid identity is a starting point. The resource policy decides access.",
    ],
    [
      "Allow any customer role",
      "Customers can share a role without sharing accounts.",
    ],
  ],
  reliability: [
    "A payment response times out. What can you conclude?",
    0,
    [
      "Its outcome is unknown",
      "Look up the original reference or use guaranteed duplicate protection before retrying.",
    ],
    [
      "The provider never charged",
      "The result could have been lost after the charge.",
    ],
    [
      "A new request ID is safe",
      "A new key can make a retry look like a second payment.",
    ],
  ],
  mapping: [
    "An entity is loaded, its context closes, then a field changes. What happens automatically?",
    2,
    [
      "An UPDATE at once",
      "The detached object no longer participates in automatic dirty checking.",
    ],
    [
      "A new row is inserted",
      "Editing a Java field is not an insert operation.",
    ],
    [
      "Only the detached object changes",
      "Reload a managed entity and apply the intended edit in a transaction.",
    ],
  ],
  relations: [
    "Loan.student owns student_id. Which assignment writes the relationship when the loan is persisted?",
    0,
    [
      "loan.setStudent(student)",
      "The owning side controls the foreign key. Keep the other direction consistent as well.",
    ],
    [
      "Only student.getLoans().add(loan)",
      "This updates the inverse collection alone. A reload can reveal the missing link.",
    ],
    [
      "Only changing mappedBy",
      "That is mapping metadata. It does not assign this loan to a member.",
    ],
  ],
  fetching: [
    "One list query and 25 separate author lookups. How many SQL statements?",
    1,
    ["25", "Count the first query that returned the book list too."],
    [
      "26",
      "One parent query plus 25 additional lookups. That is the N+1 pattern.",
    ],
    [
      "One",
      "Lazy access may cause extra SQL unless the associations are already available.",
    ],
  ],
  transactions: [
    "A transaction flushes a write and then rolls back. What survives in a transactional table?",
    2,
    [
      "Every flushed change",
      "Flushing synchronizes SQL but does not commit it.",
    ],
    [
      "Just the first write",
      "Rollback affects the whole transaction, not individual statement positions.",
    ],
    [
      "None of those writes",
      "The transaction was never committed. External effects would need separate handling.",
    ],
  ],
  models: [
    "Which source can reliably answer “what is my balance now?”",
    0,
    [
      "An authorized live lookup",
      "The current state belongs to the account service.",
    ],
    [
      "A model’s training data",
      "Training does not give it live private account data.",
    ],
    [
      "A previous conversation",
      "Even a correct earlier balance can become stale.",
    ],
  ],
  chat: [
    "A model returns valid JSON with an unknown category. What should your service do?",
    1,
    [
      "Trust it because parsing succeeded",
      "Parsing checks representation. Business constraints still matter.",
    ],
    [
      "Validate and route to a safe fallback",
      "Require an allowed category before triggering workflow actions.",
    ],
    [
      "Retry indefinitely",
      "Unbounded retries raise cost and can leave the user waiting forever.",
    ],
  ],
  retrieval: [
    "The correct paragraph is in 8 of 10 retrieved sets. What is retrieval hit rate?",
    2,
    [
      "60%",
      "Six final answers might be correct, but that measures a different stage.",
    ],
    ["100%", "Two requests missed the needed evidence."],
    [
      "80%",
      "Eight sets contain the evidence. Generation quality must be checked separately.",
    ],
  ],
  tools: [
    "A model requests a refund tool. What proves the refund is authorized?",
    1,
    [
      "The wording of the request",
      "A generated request is a proposal. It cannot grant permission.",
    ],
    [
      "Server-side permission checks and required confirmation",
      "The service verifies identity, current eligibility and the exact approved operation.",
    ],
    [
      "A tool description",
      "Descriptions guide selection. They cannot enforce a financial boundary.",
    ],
  ],
  modeling: [
    "Five physical books share one ISBN. What carries checkout status?",
    1,
    [
      "The title",
      "A single title cannot describe five independent availability states.",
    ],
    [
      "Each physical copy",
      "Each barcode identifies an independently lendable item.",
    ],
    [
      "The author",
      "Authorship has no bearing on a particular copy’s availability.",
    ],
  ],
  patterns: [
    "A provider sends rates in the opposite direction from your domain contract. Which pattern translates it?",
    0,
    [
      "Adapter",
      "It converts the external interface and units into your internal contract.",
    ],
    ["Singleton", "Controlling instance count cannot fix currency direction."],
    [
      "Observer",
      "Notifying listeners solves a different communication problem.",
    ],
  ],
  design: [
    "A late payment for A arrives after B acquires the same slot. What guards confirmation?",
    2,
    ["Status equals HELD", "The status may describe the new customer’s hold."],
    [
      "Match the chef alone",
      "The same chef can have different slots and owners.",
    ],
    [
      "Check the exact hold ID, state and expiry",
      "The payment must belong to the still-valid hold. Handle the old charge separately.",
    ],
  ],
  distributed: [
    "A worker publishes an outbox event and crashes before marking it sent. What can happen?",
    0,
    [
      "A duplicate delivery",
      "The relay can retry an already delivered event. Consumers need duplicate protection.",
    ],
    [
      "The original transaction automatically rolls back",
      "The business transaction was committed before publication.",
    ],
    [
      "Exactly one delivery is guaranteed",
      "The local transaction does not include the broker acknowledgement and final status update.",
    ],
  ],
  tables: [
    "Three loans exist. Two return dates are NULL. What does COUNT(returned_on) give?",
    1,
    ["3", "COUNT(*) counts all rows."],
    ["1", "COUNT(column) counts only non-null values."],
    ["2", "That is the number of missing dates."],
  ],
  joins: [
    "Student 2 has no loans. After a left join, what is COUNT(l.id) for student 2?",
    0,
    ["0", "The placeholder row has a null loan ID, which this count ignores."],
    ["1", "That would be the result of COUNT(*) on the placeholder row."],
    [
      "No row",
      "The left join keeps student 2 unless a later filter removes the row.",
    ],
  ],
  reports: [
    "Salaries are 100, 100, 90. Which function ranks 90 second?",
    2,
    ["RANK", "It leaves a gap after the tied first-place salaries."],
    ["ROW_NUMBER", "It assigns distinct positions, putting 90 third."],
    [
      "DENSE_RANK",
      "The two highest salaries share rank one. The next distinct salary is rank two.",
    ],
  ],
  indexes: [
    "Two customers read the last unit. What prevents both from purchasing it?",
    1,
    [
      "Adding a fast index",
      "Shorter lookups still allow both callers to see the same old value.",
    ],
    [
      "Conditional update and check its row count",
      "The database checks availability as part of the write. Only a successful claim can proceed.",
    ],
    [
      "Refreshing the UI faster",
      "The UI is a snapshot. The decision must happen in the authoritative store.",
    ],
  ],
};
