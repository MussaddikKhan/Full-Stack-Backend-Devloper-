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

## Act out a single visit

Asha puts copy 42 on the desk. The librarian checks her membership and scans the barcode. A second librarian tries to lend that very copy to Kabir. Which object knows the barcode, which one remembers the borrower, and where should the second request be stopped?

~~~sequence
Find|Copy 42|The repository looks up the physical item. Two books with the same title can still be different items.
Decide|Claim once|The service coordinates a conditional claim against shared storage. If the copy is unavailable, stop before creating a loan.
Remember|Loan 101|Save who borrowed which copy and when. Commit this record together with the claim. Return a receipt only for a successful operation.
~~~

Now remove one piece at a time. Without a copy ID, you cannot tell two editions apart reliably. Without a loan, you lose the borrower and dates. Without a shared claim, two service instances can both promise the same item. That gives each part of the design a reason to exist.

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

## Change the lending period without rebuilding checkout

A professor may now borrow for 30 days and a student for 14. Before editing a class, write two expected dates. A loan beginning on June 1 is due June 15 for a student and July 1 for a professor under an elapsed-calendar-days policy.

~~~java
static LocalDate dueOn(LocalDate start, boolean professor) {
    int days = professor ? 30 : 14;
    return start.plusDays(days);
}
~~~

This small function needs only a date and a decision about membership. It can be tested without a database. If several types of member and holiday rules arrive later, the service can delegate to a dedicated lending policy. The copy’s availability check should still be identical for both people.

Now handle a return. Set the active loan’s return time and make the copy available together. Keep the original due date on the loan. If the rule changes tomorrow, a historical receipt still needs to show what was promised when the student borrowed the book.`,
};
