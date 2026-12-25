export default {
  topic: "spring",
  id: "workshop",
  name: "Lab · Build a loan API",
  title: "Build and test a Spring Boot loan API",
  related: ["testcase"],
  drills: [
    {
      id: "workshop-1",
      section: "Lab · Build a loan API",
      scenario: true,
      title: "Why can two correct HTTP requests receive different responses?",
      answer:
        "A successful first transaction changes availability. The conditional update in the next transaction cannot match an already claimed copy, so the service reports a conflict.",
      followUp: "What if the first client lost its success response?",
      reply:
        "The lab does not know that a retry is the same intent. To return the original receipt add a stored request key scoped to the authenticated user.",
    },
    {
      id: "workshop-2",
      section: "Lab · Build a loan API",
      scenario: true,
      title: "How do you prove the two writes are atomic?",
      answer:
        "Force the loan insert to fail after the availability update. Once the transaction ends, load the copy separately and assert it is available and no loan exists.",
      followUp: "Does a mock repository prove rollback?",
      reply:
        "No. A mock can prove calls were made. The rollback test needs actual transaction management and a database.",
    },
    {
      id: "workshop-3",
      section: "Lab · Build a loan API",
      title: "What would change before using this example with real students?",
      answer:
        "Add verified identities, authorization, durable storage, migrations, auditability, duplicate protection, observability and tests against the chosen database.",
      followUp: "Why test the production database separately?",
      reply:
        "Locking, SQL dialect, isolation and error codes can differ from the in-memory database. A passing H2 test alone is insufficient.",
    },
  ],
  body: `You have seen two students reach for the last book in Java. Now let two HTTP requests reach the same database row. This local project includes the controller, validation, transaction, JPA mappings, H2 database and four tests. You can read every step below before installing anything.

## Get one request working

Download the lab at the top of this page and unzip it. Open the folder containing pom.xml. You need a JDK 17 or 21 and Maven 3.9. The first run downloads dependencies. The app binds to your own machine and uses a temporary database, so you do not need a database account.

~~~bash
mvn test
mvn spring-boot:run
~~~

Read the test summary before starting the app. You should see four tests and no failures. Leave the application running and open a second terminal. This example uses Bash. Alternatively send the same JSON with a REST client.

~~~bash
curl -i -X POST http://127.0.0.1:8080/copies/42/loans \\
  -H 'Content-Type: application/json' \\
  -d '{"borrower":"Asha"}'
~~~

The first request should return **201 Created** and a loan ID. Repeat it with the name Kabir. Expect **409 Conflict** because the copy is already taken. Send an empty name and expect **400 Bad Request**. Why 400 even when the book is unavailable? The input check happens before the service tries to claim the copy. Stop with Ctrl+C. A restart seeds a fresh copy.

## Trace the files in execution order

1. **LibraryApplication.java** starts Spring and seeds copy 42. The object has an ID and an availability flag.
2. **LoanController.java** maps the URL and reads the body into a record. The borrower name is a dummy label, not authenticated identity. A real service would derive it from a verified account.
3. **LendingService.java** enters one transaction. Both the availability update and the loan insert must succeed.
4. **Copies.java** declares an update using entity and property names. Hibernate translates the JPQL into SQL. A row count of one means this caller won.
5. **Loan.java** points to a BookCopy using a many-to-one association. **Loans.java** inherits save from JpaRepository. The service returns the generated loan ID.

~~~java
@Transactional
public long borrow(long copyId, String borrower) {
    if (copies.claim(copyId) != 1) {
        throw new Unavailable();
    }
    Loan loan = new Loan(copies.getReferenceById(copyId), borrower);
    return loans.save(loan).getId();
}
~~~

Why use a reference after claiming? The successful update has already established that the copy row exists inside this transaction. The new loan needs its ID for the foreign key. We do not need to fetch a full copy just to display its fields.

## Break one assumption

Open **LoanTest.java**. The concurrency test runs two tasks on separate threads. Both call the Spring-managed service. A barrier starts them close together, but it does not force the database to execute the statements in any particular order. The test checks exactly one winner, one loan and no availability.

The rollback test deliberately passes a null borrower directly to the service, bypassing web validation. The loan cannot be stored. If the earlier claim stayed committed the library would lose a book without gaining a loan. The test looks up the row afterwards to prove it became available again.

> Pehle test ka naam padho aur expected result likho. Phir method kholo. Code ki har line ko ek expectation se jodo.

## Make it your own

Add a read endpoint that returns only copy ID and availability. Test it before and after borrowing, and handle an unknown ID. Then make one improvement: distinguish missing copies from conflicts, or implement a transactional return. Show the failing test before the fix and the passing result afterwards.

The project uses H2 and simplified errors. It does not authenticate users, persist data across restarts or guarantee duplicate-safe request replay. Demonstrate exactly what you changed. A credible interview answer can begin “I extended a guided local project and verified this behavior with these tests.”`,
};
