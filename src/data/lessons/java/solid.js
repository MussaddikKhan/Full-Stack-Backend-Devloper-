export default {
  topic: "java",
  id: "solid",
  name: "Composition & SOLID",
  title: "Adding a payment rule without rewriting checkout",
  related: [],
  drills: [
    {
      id: "singleton-holder",
      section: "Composition & SOLID",
      title: "How does a lazy singleton use class initialization?",
      answer:
        "Put a static final instance in a private nested holder class. An accessor reads Holder.INSTANCE, triggering initialization on first active use with JVM coordination.",
      followUp: "Is mutable singleton state also protected?",
      reply:
        "No. Safe initialization does not serialize later updates. Guard the actual invariant.",
    },
    {
      id: "solid-1",
      section: "Composition & SOLID",
      title: "How does aggregation differ from composition in object modeling?",
      answer:
        "A shared external gateway can live independently of checkout. A privately owned line item may live only as part of one order. Ownership and lifetime distinguish the relationships.",
      followUp: "Does Java enforce those lifetimes?",
      reply:
        "References alone do not express exclusive ownership. API design and copying enforce the intended boundaries.",
    },
    {
      id: "solid-2",
      section: "Composition & SOLID",
      title: "When does a service need splitting?",
      answer:
        "Trace changes and dependencies. A tax calculation changing because a mail template changed is evidence that unrelated responsibilities share a boundary.",
      followUp: "How do I refactor safely?",
      reply:
        "Capture current behavior in tests, extract one responsibility and keep callers working at each step.",
      scenario: true,
    },
    {
      id: "solid-3",
      section: "Composition & SOLID",
      title: "What does the Law of Demeter discourage?",
      answer:
        "Long chains that navigate through another object’s internal structure. Ask the object that owns a decision to perform it.",
      followUp: "Can fluent builders still be reasonable?",
      reply:
        "Yes. A fluent operation on one abstraction differs from reaching into several unrelated collaborators.",
    },
    {
      id: "solid-4",
      section: "Composition & SOLID",
      title: "Can a static utility replace a singleton?",
      answer:
        "A stateless utility can expose pure functions. An instance can implement an interface and be injected with dependencies.",
      followUp: "Can a singleton be shared across every JVM?",
      reply:
        "No. Even a static instance is scoped to its defining class and loader.",
    },
  ],
  check: [
    "Which change illustrates a useful extension point?",
    2,
    [
      "Copy checkout for each fee",
      "Duplicated coordination is harder to maintain.",
    ],
    ["Add a new fee branch to every caller", "Callers now own the same rule."],
    [
      "Supply another Fee implementation",
      "One policy changes while checkout stays stable.",
    ],
  ],
  body: `An invoice method calculates fees, formats a PDF, charges a card and sends mail. The tax team and the email team keep editing the same method. Split by reasons to change and trace one request across the new boundaries.

## Make a change without charging a real card

Suppose a store waives its usual ten percent fee for members. We want a test proving that a ₹100 order costs a member ₹100 and everyone else ₹110. Why should running this test require a real card number?

~~~unpack
Gateway fake = total -> "Charged " + total;
Gateway|Interface|A contract describing the action the checkout needs from a payment provider.
fake|Test implementation|Use this stand-in while checking our maths. It never calls a bank.
total -> "Charged " + total|Lambda|A short function. Given 110 it returns the text Charged 110. The arrow separates its input from its work.
~~~

Ask which parts should change for the member offer. Only the fee calculation should care about membership. The payment provider can stay the same. Designing around that boundary lets us test the price policy today and replace the bank tomorrow.

## Give each decision one owner

Single responsibility asks which change should affect a class. A fee policy owns arithmetic. A payment port describes charging. Checkout coordinates them. Interface segregation keeps the port small so a payment fake need not implement refunds, statements or unrelated operations.

Dependency inversion means checkout depends on the capability it needs. Dependency injection is one way to supply an implementation from outside. No framework is necessary.

## Compose a small service

~~~java
public class PaymentRules {
    interface Fee { int on(int amount); }
    interface Gateway { String pay(int total); }
    record Checkout(Fee fee, Gateway gateway) {
        String buy(int amount) {
            if (amount <= 0) throw new IllegalArgumentException();
            return gateway.pay(Math.addExact(amount, fee.on(amount)));
        }
    }

    public static void main(String[] args) throws Exception {
        Gateway fake = total -> "Charged " + total;
        Checkout regular = new Checkout(a -> a / 10, fake);
        Checkout member = new Checkout(a -> 0, fake);
        System.out.println(regular.buy(100));
        System.out.println(member.buy(100));
    }
}
~~~

~~~output
Charged 110
Charged 100
~~~

For \`regular.buy(100)\` the fee function returns 10. \`Math.addExact()\` adds this to 100 and would report an integer overflow if the sum did not fit. The fake gateway receives 110 and returns “Charged 110”.

For \`member.buy(100)\` we change only the fee function. It returns 0, so the same gateway receives 100. This is the **open-closed principle** in a specific place. We can supply a new Fee implementation while leaving the tested checkout steps alone.

Another useful test is a gateway that throws after receiving a valid amount. The checkout should never manufacture a success message for that transaction. The fake above only proves what amount we sent.

> Agar sirf fees ka rule badla hai, to payment bhejne wala code kyun badle? Yahin se decide karo ki responsibility kahan alag karni hai.

## Debug a broken substitution

Suppose a new gateway returns success even when payment was declined. The Java signatures fit, but existing callers now dispatch goods without payment. Liskov substitution requires replacements to preserve the promised behavior. Define a typed outcome, test success and refusal against every implementation and check that failure never triggers dispatch.

Composition delegates work to collaborators. Inheritance makes a stronger promise that a subtype can stand in for its parent. Extract a boundary where it simplifies a real change. An interface for every private calculation can make the flow harder to follow.`,
};
