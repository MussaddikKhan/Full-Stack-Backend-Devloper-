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
  body: `You put a catch block around a failed loan insert. The log prints “Handled”. The debugger reaches the end of checkout. Your caller still receives \`UnexpectedRollbackException\`. Did the catch block fail? It did its job. There was a second decision waiting outside your method.

## Draw the calls as two boxes around one operation

The checkout service reserves a copy. A separate loan writer records who took it. Both methods use \`@Transactional\`. Spring has to decide what to do when a transactional method is called while another transaction is already in progress. The name for that rule is **propagation**.

Imagine one sheet of paper with “transaction T1” at the top. The checkout service writes **reserve copy 42**. The writer tries to add **create loan 101** on the same sheet. The second step fails and Spring marks that sheet for cancellation.

The checkout method can catch the Java exception and move on. But there is still only one sheet. At the end, the person responsible for handing in T1 sees the cancellation mark. They cannot honestly report that checkout committed.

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

## Move the catch block by one method

Here are three versions of the story. Assume ordinary Spring proxy behavior, an unchecked application exception, default rollback rules and no independent database error that makes the transaction unusable.

| Where is the exception caught? | What did the transaction interceptor see? | Likely result |
| --- | --- | --- |
| Inside the writer, before it returns normally | No exception crossed the writer boundary | Outer work can still commit |
| In checkout, after the exception escaped the participating writer | The inner boundary already saw the failure | Attempting the outer commit can report an unexpected rollback |
| Outside checkout, after failure escaped both methods | The owner saw the actual exception | The caller can report the original failure after rollback |

The first row is particularly dangerous. Silently handling an error could allow the reservation to survive without its matching loan. Decide what the operation promises before deciding where to catch an exception.

## Choose a different boundary only for a different promise

| Propagation | Practical meaning |
| --- | --- |
| REQUIRED | Share the current transaction when present |
| REQUIRES_NEW | Suspend the outer transaction and start an independent one |
| NESTED | Use a savepoint within an existing transaction where supported |
| MANDATORY | Reject the call if no transaction already exists |

An independent audit record might intentionally survive a failed checkout. Splitting stock and the loan across independent commits can instead sell the same copy twice. An outer transaction may hold a connection while the inner one asks for another. Size and test that path carefully. JDBC savepoint support does not guarantee that the JPA persistence context can rewind all its object state.

> Catch karne se Java ka flow aage badh gaya. Database transaction pe rollback ka decision pehle hi lag chuka tha.

## When a second transaction creates a second problem

A team wants an audit record for every checkout attempt, including failed ones. A separate transaction can make sense if the record truthfully says “attempted”. If it says “book issued” and checkout later rolls back, we have created a durable lie.

Now imagine a pool with ten connections. Ten outer transactions each hold one connection. Every one enters a \`REQUIRES_NEW\` audit operation that needs another connection. How many are free? Zero. Each outer call waits for its inner call, and no outer call is ready to release a connection. A timeout may be the first visible symptom.

A savepoint works differently. Think of a pencil mark on the same sheet. You can undo work back to that mark when supported. If the whole sheet is later discarded, even the earlier work is lost. A savepoint cannot preserve an audit record across the outer rollback.`,
};
