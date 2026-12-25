export default {
  topic: "lld",
  id: "modeling",
  name: "Objects & contracts",
  title: "Turn a requirement into a class design",
  related: [
    "approach",
    "bookcopy",
    "valueobject",
    "composition",
    "responsibility",
    "liskov",
    "dip",
  ],
  drills: [
    {
      id: "modeling-1",
      section: "Objects & contracts",
      title: "What is high cohesion in this design?",
      answer:
        "A cohesive class holds closely related behavior and state. A copy owns its state transitions while a loan policy owns duration rules.",
      followUp: "What is a sign of low cohesion?",
      reply:
        "A copy class that also formats emails, connects to a database and calculates memberships changes for unrelated reasons.",
    },
    {
      id: "modeling-2",
      section: "Objects & contracts",
      scenario: true,
      title: "When should I avoid introducing an interface?",
      answer:
        "If one small internal class has no meaningful alternative and a clear responsibility, an extra interface may only add navigation.",
      followUp: "Where is an interface especially useful?",
      reply:
        "At an external boundary, around a changing policy or where tests need a controlled implementation.",
    },
  ],
  body: `“Design a library” is too big to solve in a single breath. Pick one request you can walk from beginning to end. We will borrow a particular copy and guarantee that no two members hold it at once.

## Ask questions that change the design

Can different copies of one title be borrowed independently? Yes, so Book and Copy are different objects. Is borrowing history required? Yes, so a boolean alone cannot represent the facts we need. Are renewals allowed? Leave them for a later extension. These answers remove more ambiguity than listing design patterns.

An **entity** has an identity that continues as its state changes. A copy keeps the same barcode across loans. A **value object** is described by its values. A range of two dates can be compared by its dates. A **service** coordinates work involving several objects or systems.

## Put each rule somewhere specific

| Responsibility | Owner | Why |
| --- | --- | --- |
| Reject an unavailable copy | BookCopy | Knows its own state |
| Decide how long a member may borrow | LoanPolicy | Varies by membership |
| Find and save copies | CopyRepository | Keeps storage concerns together |
| Coordinate borrowing | LendingService | Needs the member, copy and loan history |

~~~java
final class BookCopy {
    private boolean available = true;
    void checkOut() {
        if (!available) throw new IllegalStateException("On loan");
        available = false;
    }
    void checkIn() {
        if (available) throw new IllegalStateException("Already in");
        available = true;
    }
}
~~~

This small object makes the legal transitions explicit. The first checkout succeeds. The second fails. A public \`setAvailable(boolean)\` leaves every caller to decide which change is valid. Keep the public operations close to how users describe the work.

## Walk the interaction

~~~flow
Request|Copy ID|The controller identifies the member and receives the barcode. It hands valid inputs to a use case.
Service|Borrow|The coordinator loads the copy, checks membership policy and obtains a due date from a clock.
Domain|checkOut|The copy changes only if available. A new loan records the member, copy and due date.
Storage|Commit|The transaction records both changes. A constraint or conditional update protects the rule across requests.
~~~

A service owning the transaction gives us a place to roll back if writing the loan fails. The object model alone cannot coordinate two application instances. State that limit while you draw.

## Test by changing a requirement

A professor now gets 30 days and a student gets 14. A new duration policy should leave copy availability untouched. If you need to edit the controller, entity, database adapter and notification code to change a duration, the rule is scattered. Move it behind a clear contract.

> Class diagram se pehle ek successful request aur ek failing request bolo. Har step ke saamne likho ki yeh decision kis class ka hai.

Draw how a return works. Keep the old Loan row and record a return time. If the next member borrows the copy, history still distinguishes the two events.`,
};
