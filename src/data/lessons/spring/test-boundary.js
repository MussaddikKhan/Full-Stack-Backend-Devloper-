export default {
  id: "test-boundary",
  topic: "spring",
  group: "Spring MVC",
  name: "Unit, slice & integration tests",
  title: "Which test would catch a half-finished checkout?",
  lab: "LoanTest#failingTheInsertRestoresTheCopy",
  drills: [
    {
      id: "test-boundary-1",
      section: "Unit, slice & integration tests",
      title: "What does Mockito verify in a controller unit test?",
      answer:
        "It can show which collaborator was called and with what arguments. By itself it does not execute request conversion, filters or database writes.",
      followUp: "When is a fake easier to understand?",
      reply:
        "A small in-memory implementation can make a state transition easier to see than a long sequence of mocked calls.",
    },
    {
      id: "test-boundary-2",
      section: "Unit, slice & integration tests",
      title: "Why did an invalid entity pass a repository test?",
      answer:
        "The persistence provider may have queued a write without sending SQL yet. Force a flush before expecting a database constraint failure.",
      followUp: "What might still be missed?",
      reply:
        "Some constraints are checked at commit. Test an actual transaction boundary for those rules.",
      scenario: true,
    },
    {
      id: "test-boundary-3",
      section: "Unit, slice & integration tests",
      title: "Should every test use @SpringBootTest?",
      answer:
        "Loading everything increases startup cost and can make failures harder to isolate. Use focused tests for rules and a few broader tests for boundaries.",
      followUp: "When do I need a real target database?",
      reply:
        "When relying on dialect-specific SQL, locking, data types, query plans or isolation behavior.",
    },
  ],
  related: ["testing", "testcase"],
  check: [
    "Which test most directly proves that a failed loan does not permanently claim its copy?",
    1,
    [
      "Verify two mocked repository calls",
      "Interactions do not prove commit behavior.",
    ],
    [
      "Trigger the real insert failure and reread after rollback",
      "This checks the state users would see.",
    ],
    ["Send an empty request body", "It can fail before the first write."],
  ],
  body: `A unit test proves that the service called the book repository. A second assertion proves it called the loan repository. Can the system still mark a book unavailable without recording a loan? Yes. Neither assertion tells you what happened to those writes after the second one failed.

## Choose the smallest useful boundary

| Question | Suitable test | What remains unproved |
| --- | --- | --- |
| Did we calculate the correct date? | Plain JUnit with a fixed clock | Spring configuration |
| Does a blank borrower produce 400? | MVC test with the real validation rules | Database constraints |
| Does a repository query return the right rows? | @DataJpaTest with flush and clear | The entire HTTP call |
| Does a failed insert restore stock? | A managed service with real transaction management | Behavior under every database engine |

A **slice** loads selected infrastructure. \`@WebMvcTest\` prepares an MVC slice. \`@DataJpaTest\` focuses on persistence and usually rolls test transactions back. \`@SpringBootTest\` loads the application context. With MockMvc you can still exercise a request without opening a real TCP port. A random-port test goes further by using an actual server.

## Arrange the exact failure

~~~sequence
Given|Copy 42 free|A reset gives the test an available copy. No other loan should explain a later failure.
When|Null borrower|The test calls the managed service directly. The claim succeeds, then the loan violates its database constraint.
Then|Copy 42 free|After the transaction ends the test queries again. The failed loan must not leave a committed claim.
~~~

## Why we skip the controller on purpose

~~~java
assertThrows(DataIntegrityViolationException.class,
    () -> service.borrow(42L, null));
assertTrue(copies.findById(42L).orElseThrow().isAvailable());
~~~

The controller would reject invalid input before any write. That would test a different promise. Here the test must reach the database after the first update. Read the separate \`blankNameIsRejectedBeforeWriting()\` test to see the earlier rejection.

> Agar pehli write hui hi nahi, toh test se rollback ka proof kaise milega? Failure us point par lao jahan pehli write ho chuki hai.

## Investigate a test that always passes

A test-level transaction can wrap a call that production makes without an outer transaction. This can hide a missing boundary or let lazy loading continue longer than it should. Check which transaction the assertion runs in. For commit behavior, observe the result after the service finishes from a separate context. For concurrency, use independent workers and verify the final rows in addition to status codes.`,
};
