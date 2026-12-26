export default {
  topic: "lld",
  id: "distributed",
  name: "Distributed workflows",
  title: "Move from one database to two services",
  related: ["micro", "partial", "outbox", "sync"],
  drills: [
    {
      id: "distributed-1",
      section: "Distributed workflows",
      title: "What is orchestration compared with choreography?",
      answer:
        "An orchestrator decides the next step centrally. In choreography services react to events and publish outcomes that trigger other services.",
      followUp: "Why choose orchestration for a payment workflow?",
      reply:
        "Explicit state and recovery decisions can be easier to audit. The coordinator itself must be durable and recoverable.",
    },
    {
      id: "distributed-2",
      section: "Distributed workflows",
      scenario: true,
      title:
        "A message arrives twice and the second delivery has a different event ID. What can go wrong?",
      answer:
        "Deduplicating only by event ID may miss the same business operation published twice. Protect the effect with a unique business identity as well.",
      followUp: "What key could represent a credit?",
      reply:
        "A transfer ID combined with the leg type, such as destination credit, assuming the business permits exactly one such leg.",
    },
  ],
  body: `A transfer inside one database can debit and credit in a single transaction. Now imagine a separate provider owns the destination wallet. A local rollback cannot travel through the network and undo its committed credit. The problem has changed even if the API still looks identical.

## How a refund can accidentally create money

Asha sends ₹100 to another wallet. Her service debits ₹100. The other provider credits ₹100 and loses its connection before replying. If we immediately put ₹100 back into Asha’s account, both people have it.

~~~sequence
Local database|−₹100|Save the debit and a durable instruction to send transfer 42 together. The transfer is still pending.
Provider|+₹100|The provider credits the destination. The reply is lost. Locally, the result is still unknown.
Reconcile|Complete 42|Check the provider’s record for transfer 42. A confirmed credit means finish locally. Repeating the credit or refunding now would be wrong.
~~~

“Pending” describes what this service knows. It is a real state that the customer can see while the service checks again. For a confirmed permanent rejection, a separate compensating credit can undo the debit and leave an audit trail.

## Choose a simple starting point

If the same team changes both balances together and the workload fits one database, start with separate application modules and a single transaction. A microservice boundary buys independent deployment, ownership or scaling at the cost of more failure modes. Name the constraint that makes that cost worthwhile.

If the destination is externally controlled, store a Transfer with its own ID, amount, currency and status. Every message and retry refers to the same ID.

~~~flow
Reserve|PENDING|Place a hold against available funds. A second withdrawal cannot spend the reserved amount.
Request|Credit|Record the intended command durably. A worker sends it with the transfer ID so the destination can reject duplicates.
Resolve|Status|Classify the response as confirmed, definitively rejected or unknown. A lost response belongs to the third group.
Complete|Ledger|Finalize the debit on confirmed credit. Release the hold only on a verified failure. Reconcile unresolved cases.
~~~

## The gap between commits and messages

Writing the reservation and then publishing a message creates a gap. A crash after the first action can leave money reserved forever. Publishing first creates the opposite risk. A consumer may credit money for a reservation that never committed.

Use an **outbox**. The reservation and intended event are two local database writes in one transaction. A relay reads committed outbox rows and sends them. Marking an event delivered is a separate step, so duplicates remain possible. A receiving service can claim the event ID in its own database transaction with its business change.

## Compensation is another operation

A saga coordinates several local steps with explicit recovery. Releasing a confirmed failed reservation is a compensating step. It needs its own ID, permission checks, audit record and retry policy. If the credit succeeded and the response was lost, compensation without investigation can create money. Preserve pending status and query the destination using the original transfer ID.

## Test the crash between two successful steps

Take transfer 42 and stop one component at a time in a controlled test. Decide what evidence should remain before you restart it.

| Failure point | Evidence that survives | Recovery |
| --- | --- | --- |
| After local commit, before sending | Debit and unsent instruction | Publish the stored instruction |
| After the destination credits, before its reply | One credit under transfer 42 | Look up or safely repeat the same ID under the provider’s contract |
| After the result is stored, before the phone hears | Final transfer status | Return the saved receipt on a status lookup |

Read both ledgers afterwards. One debit of ₹100 and one credit of ₹100 should describe this transfer. Check the entry IDs as well as the totals. Two duplicate debits and two duplicate credits would also balance.

In production, track how long the oldest pending transfer has waited, how many instructions remain unsent and how often duplicates arrive. Give the customer a pending receipt with a status lookup. If a provider cannot confirm an uncertain result safely, send it for investigation before moving money again.`,
};
