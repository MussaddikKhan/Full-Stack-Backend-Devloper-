export default {
  lab: "LoanTest#onlyOneConcurrentRequestWins",
  group: "Build & operate",
  topic: "spring",
  id: "workshop",
  name: "Lab · Build a loan API",
  title: "Build and test a Spring Boot loan API",
  related: ["return-copy"],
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
  body: `You have seen two students reach for the last book in Java. Now let two HTTP requests reach the same database row. This local project includes the controller, validation, transaction, JPA mappings, H2 database and four checkout tests, plus separate exercises for Spring Core, Boot, Hibernate and Security. You can read every step below before installing anything.

## Predict the result before starting Spring

The lab starts with exactly one copy numbered 42. You can check the whole request flow with three attempts. Each attempt tests a different boundary. Leave the same application running across all three.

~~~sequence
Asha|201 Created|A valid name reaches the service. One database row changes from available to unavailable and the loan receives an ID.
Kabir|409 Conflict|The same copy is already out. The update affects zero rows. The service cannot issue another loan.
Blank name|400 Bad Request|The controller validates the incoming data before the service checks availability. An invalid request should never reach the claim step.
~~~

If Kabir also gets 201, first check whether you restarted the application or used another copy number. The lab recreates its temporary database on startup. Reproducing a bug requires the same starting state as well as the same code.

## Get one request working

Use Run lab on this page to download the library project. Unzip it once. Open the folder containing pom.xml. You need a JDK 17 or 21 and Maven 3.9. The first run downloads dependencies. The app binds to your own machine and uses a temporary database, so you do not need a database account.

~~~bash
mvn "-Dtest=LoanTest" test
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
5. **Loan.java** points to a BookCopy using a many-to-one association. **Loans.java** inherits the \`save()\` method from JpaRepository. The service returns the generated loan ID.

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

## Read a failing test like a bug report

Suppose the second borrower unexpectedly receives 201. There are three claims to check. Did both calls use copy 42? How many claims changed a row? How many Loan rows were committed? Look at the **combination** of those answers.

| Observation | Where to look next |
| --- | --- |
| Both borrowers get success, one loan stored | Check response mapping and error handling |
| Two loans stored for one copy | Check that the update tests availability and that the service refuses a zero-row claim |
| No loan stored and the copy stays unavailable | Check whether both writes ran inside the same transaction |

A small extension is a read endpoint for copy availability. Decide what it returns before you write it. On a fresh start it should say available for 42. After a successful loan it should say unavailable. A missing ID should have a separate response. Test all three states so “unknown copy” cannot silently become “already taken”.

This lab uses H2, resets on restart and accepts a dummy borrower label. Authentication and duplicate-request handling are separate extensions. In an interview, show the exact test you ran and explain what state it proved. That gives you a concrete answer if someone asks how you know the race was fixed.`,
};
