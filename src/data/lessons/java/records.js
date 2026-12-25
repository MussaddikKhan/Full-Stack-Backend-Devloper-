export default {
  topic: "java",
  id: "records",
  name: "Records & sealed types",
  title: "Making invalid outcomes harder to represent",
  related: [],
  drills: [
    {
      id: "records-1",
      section: "Records & sealed types",
      title: "Can a record declare methods or static fields?",
      answer:
        "Yes. It can define behavior and static members. Its instance state comes from the components.",
      followUp: "Can it extend a domain superclass?",
      reply:
        "No. It already extends java.lang.Record. Use interfaces or composition.",
    },
    {
      id: "records-2",
      section: "Records & sealed types",
      title: "Why does a record with an array surprise HashMap users?",
      answer:
        "Generated equality on array components uses array identity. Separate equal-content arrays can yield unequal records.",
      followUp: "What is a useful alternative?",
      reply:
        "Use an immutable value representation or define consistent content equality, hashing and defensive copies.",
      scenario: true,
    },
    {
      id: "records-3",
      section: "Records & sealed types",
      title: "What is a compact constructor?",
      answer:
        "A shorter way to define canonical construction. The compiler assigns the parameters to component fields after the body.",
      followUp: "Can a record have additional constructors?",
      reply: "Yes. They must delegate to another constructor of the record.",
    },
    {
      id: "records-4",
      section: "Records & sealed types",
      title: "Does record equality imply a singleton?",
      answer: "No. Equal values can still occupy distinct objects.",
      followUp: "How could I model a single instance?",
      reply:
        "An enum with one constant can provide one instance per defining class loader.",
    },
  ],
  check: [
    "What changes inside the compact Paid constructor?",
    0,
    [
      "The parameter before field assignment",
      "The implicit final assignment stores the stripped value.",
    ],
    ["All strings in the JVM", "Only the local argument is processed."],
    ["The receipt after construction", "Record fields are final."],
  ],
  body: `A payment method returns a boolean, a receipt and an error. Can it return true with no receipt? Represent each outcome with the data it actually needs.

## Define the permitted alternatives

A sealed interface limits direct implementations. A record describes a value using named components. The compiler supplies private final component fields, accessors, a canonical constructor and standard equality, hashing and text methods unless eligible methods are supplied explicitly.

A compact constructor validates and normalizes parameters before implicit field assignments. Records are final and can implement interfaces. They cannot add extra instance fields beyond their components.

## Return a single outcome

~~~java
public class PaymentOutcome {
    sealed interface Outcome permits Paid, Declined {}
    record Paid(String receipt) implements Outcome {
        Paid {
            if (receipt == null || receipt.isBlank())
                throw new IllegalArgumentException("Missing receipt");
            receipt = receipt.strip();
        }
    }
    record Declined(String reason) implements Outcome {}
    static String describe(Outcome result) {
        if (result instanceof Paid p) return p.receipt();
        if (result instanceof Declined d) return d.reason();
        throw new IllegalArgumentException("Missing result");
    }

    public static void main(String[] args) throws Exception {
        System.out.println(describe(new Paid(" R7 ")));
        System.out.println(describe(new Declined("Insufficient funds")));
        System.out.println(new Paid("R7").equals(new Paid(" R7 ")));
    }
}
~~~

~~~output
R7
Insufficient funds
true
~~~

The first construction trims the receipt. The compact constructor normalizes both records in the equality check so the values agree. The failure only carries its reason.

> Record ke andar List final hai. Uske elements immutable hain ya nahi, ye alag se verify karna hai.

## Debug a new outcome

Add Pending to the permitted set and implement it as a third record. The Java 17 if chain still compiles and the fallback handles the new case poorly. Add a branch and a test. In Java 21 an exhaustive pattern switch can make an unhandled alternative a compiler error.

Records became permanent in Java 16 and sealed classes in Java 17. For a release 17 build use the shown instanceof patterns.`,
};
