export default {
  id: "tx-boundary",
  topic: "jpa",
  group: "JPA transactions",
  name: "Propagation & rollback",
  title: "How did my inner transaction roll back the outer one?",
  lab: "LoanTest#failingTheInsertRestoresTheCopy",
  drills: [
    {
      id: "tx-boundary-1",
      section: "Propagation & rollback",
      title: "Do checked exceptions always roll back a Spring transaction?",
      answer:
        "Under the usual default rules, unchecked exceptions and errors trigger rollback. A checked exception may need an explicit rollback rule.",
      followUp: "How can I express that requirement?",
      reply:
        "Use an appropriate rollbackFor rule at the transactional boundary and test the actual final state.",
    },
    {
      id: "tx-boundary-2",
      section: "Propagation & rollback",
      title: "Why did REQUIRES_NEW fail to create a separate commit?",
      answer:
        "Check whether the method was called on this inside the same object. Proxy-based transaction advice may never have intercepted it.",
      followUp: "How can I make the boundary explicit?",
      reply:
        "Use another managed service or a transaction template, then verify the two outcomes independently.",
      scenario: true,
    },
    {
      id: "tx-boundary-3",
      section: "Propagation & rollback",
      title:
        "Is a transaction automatically shared with a new executor thread?",
      answer:
        "Ordinary imperative Spring transactions bind their resources to the current thread. A submitted task needs its own deliberate boundary.",
      followUp: "How should I trigger work after a durable commit?",
      reply:
        "A transactional outbox can store work in the same commit and a worker can deliver it later with duplicate handling.",
    },
  ],
  related: ["propagate", "selfcall"],
  check: [
    "The inner intercepted REQUIRED call has marked the shared transaction rollback-only. Can catching the exception restore the commit?",
    0,
    [
      "No, the shared transaction must roll back",
      "The catch does not undo the marker.",
    ],
    [
      "Yes, if the outer method returns normally",
      "Actual commit still checks the marker.",
    ],
    [
      "Yes, after flush()",
      "Synchronization cannot remove the rollback decision.",
    ],
  ],
  body: `A checkout reserves a copy, calls a second service to record the loan and catches that service's runtime exception. The method reaches its return statement. Then the caller gets \`UnexpectedRollbackException\`. Trace the transaction that both services were using.

## Distinguish the Java methods from the transaction

With the usual \`REQUIRED\` propagation, a managed service call joins an existing transaction or starts one if necessary. Two method boundaries can therefore participate in the same physical transaction. The following example assumes two managed beans and a transaction manager that marks the shared transaction rollback-only on the inner failure.

~~~sequence
Outer|Transaction T|Checkout starts T and updates availability. Nothing has committed yet.
Inner|T marked|A required loan service joins T. A runtime exception leaves its intercepted method. The transaction is marked rollback-only.
Outer returns|Rollback|The outer method swallowed the exception. The commit attempt still encounters the rollback-only marker and reports failure.
~~~

## Find the line that misleads the reader

~~~java
@Transactional
public void checkout() {
    reserve();
    try {
        loanWriter.insert(); // another managed bean
    } catch (IllegalStateException failure) {
        log.warn("Loan failed", failure);
    }
}
~~~

The catch block changes normal Java control flow. It cannot remove a rollback-only marker already set by an inner interceptor. Let the failure reach the owning boundary, then translate the result into a useful response. If the inner call never crossed a proxy, inspect whether the resource or another interceptor marked the transaction instead.

## Choose a different boundary only for a different promise

| Propagation | Practical meaning |
| --- | --- |
| REQUIRED | Share the current transaction when present |
| REQUIRES_NEW | Suspend the outer transaction and start an independent one |
| NESTED | Use a savepoint within an existing transaction where supported |
| MANDATORY | Reject the call if no transaction already exists |

An independent audit record might intentionally survive a failed checkout. Splitting stock and the loan across independent commits can instead sell the same copy twice. An outer transaction may hold a connection while the inner one asks for another. Size and test that path carefully. JDBC savepoint support does not guarantee that the JPA persistence context can rewind all its object state.

> Catch karne se Java ka flow aage badh gaya. Database transaction pe rollback ka decision pehle hi lag chuka tha.

## Separate the lab proof from the interview scenario

The runnable loan test checks the basic atomicity rule. The insert fails and the entire checkout is undone. It does not catch an inner exception. To model the opening incident, move the write to a second managed bean, let a runtime failure leave its REQUIRED method, then catch it in the outer service and assert failure at commit. Verify the final state from a new transaction.`,
};
