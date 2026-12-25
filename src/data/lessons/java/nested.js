export default {
  topic: "java",
  id: "nested",
  name: "Nested classes & packages",
  title: "What a nested class can see",
  related: [],
  drills: [
    {
      id: "nested-1",
      section: "Nested classes & packages",
      title: "What does a static import change?",
      answer:
        "It lets code use an accessible static member by its simple name. For example import static java.lang.Math.max allows max(a, b).",
      followUp: "Does it copy the method?",
      reply: "No. It affects name resolution in the source file.",
    },
    {
      id: "nested-2",
      section: "Nested classes & packages",
      title: "Why does new Receipt() fail inside static main?",
      answer:
        "There is no current cart in a static method. This inner class needs a particular cart as its enclosing instance.",
      followUp: "When is making it static better?",
      reply:
        "When it only needs explicit constructor arguments and should not retain the cart.",
      scenario: true,
    },
    {
      id: "nested-3",
      section: "Nested classes & packages",
      title: "Does final prevent changes to a captured list?",
      answer:
        "It prevents reassigning the variable. The referenced list may still allow mutation.",
      followUp: "Is capture a thread-safety mechanism?",
      reply: "No. Shared mutable state still needs coordination.",
    },
    {
      id: "nested-4",
      section: "Nested classes & packages",
      title: "How does this differ in a lambda and an anonymous class?",
      answer:
        "A lambda uses the enclosing meaning of this. In an anonymous class this refers to the anonymous instance.",
      followUp: "How can an inner class name the enclosing object?",
      reply: "Use OuterClass.this when that instance is in scope.",
    },
  ],
  check: [
    "Which type can be constructed without a cart instance?",
    1,
    ["A non-static member Receipt", "It needs an enclosing cart."],
    ["A static nested Tax", "It has no implicit outer instance requirement."],
    ["Every member class", "Some member classes are inner classes."],
  ],
  body: `A shopping cart calculates tax and prints receipts. A receipt needs the cart’s owner. A tax formula only needs numbers. Placing both types inside Cart does not mean both need a live cart.

## Decide whether an instance is needed

A static nested class works without an enclosing instance. A non-static member class is an inner class associated with an enclosing instance. A local class is declared inside a block. An anonymous class defines an unnamed implementation at the point where you create it.

A local or anonymous class can capture final or effectively final local variables. A nested interface is implicitly static. Nesting makes an API easier to discover when the helper really belongs to that outer type.

## Follow the two constructions

~~~java
public class CartTypes {
    private final String owner;
    CartTypes(String owner) { this.owner = owner; }
    class Receipt {
        String text() { return owner; }
    }
    static class Tax {
        static int amount(int price) { return price / 10; }
    }

    public static void main(String[] args) throws Exception {
        CartTypes cart = new CartTypes("Ana");
        Receipt receipt = cart.new Receipt();
        System.out.println(receipt.text());
        System.out.println(Tax.amount(500));
    }
}
~~~

~~~output
Ana
50
~~~

The first helper reads the enclosing cart’s private state. The second can be used from static main without an enclosing cart. If a global event registry stores Receipt for years, it can keep the cart alive. Store a detached value when a long lifetime is intended.

## Debug visibility across packages

A package supplies a namespace and an access boundary. No access modifier usually means package access. A similarly named subpackage is a different package. Protected adds subclass access with receiver restrictions outside the package. Public types also depend on module exports.

When two imported packages define List, use a single explicit import such as \`import java.util.List;\` or use the fully qualified name. A wildcard import does not include subpackages. java.lang is implicitly available.`,
};
