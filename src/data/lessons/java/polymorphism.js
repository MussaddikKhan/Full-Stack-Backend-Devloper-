export default {
  topic: "java",
  id: "polymorphism",
  name: "Interfaces & inheritance",
  title: "Polymorphism with real payment rules",
  related: ["dispatch", "overload", "contract", "sealed"],
  drills: [
    {
      id: "polymorphism-1",
      section: "Interfaces & inheritance",
      title: "Can an overriding method reduce visibility?",
      answer:
        "No. Code that could call the parent method must still be able to call the override.",
      followUp: "Can the return type change?",
      reply:
        "A reference return type may narrow to a subtype. Primitive return types must match.",
    },
    {
      id: "polymorphism-2",
      section: "Interfaces & inheritance",
      title: "What exceptions can an override declare?",
      answer:
        "It can omit checked exceptions or declare compatible narrower checked exceptions. It cannot add a broader checked exception to the inherited contract.",
      followUp: "Why?",
      reply:
        "A caller compiled against the parent may only be prepared to handle the parent’s declared failures.",
    },
    {
      id: "polymorphism-3",
      section: "Interfaces & inheritance",
      scenario: true,
      title:
        "Why does calling an overload with null sometimes fail to compile?",
      answer:
        "If two unrelated reference types both accept null, neither is more specific. The compiler cannot choose.",
      followUp: "Would String and Object be ambiguous?",
      reply:
        "No. String is more specific than Object. An explicit typed variable can clarify intent.",
    },
    {
      id: "polymorphism-4",
      section: "Interfaces & inheritance",
      title: "Can a private method be overridden?",
      answer:
        "Private methods are not inherited for overriding. A same-named subclass method is a separate declaration.",
      followUp: "What does @Override buy us?",
      reply:
        "The compiler flags accidental signature mismatches rather than silently creating a new overload.",
    },
    {
      id: "polymorphism-5",
      section: "Interfaces & inheritance",
      title: "When does a default method on an interface help?",
      answer:
        "It can introduce behavior shared by implementations without requiring every class to supply a body immediately.",
      followUp: "What wins against a concrete superclass method?",
      reply:
        "A matching inherited concrete class implementation generally takes precedence over an interface default.",
    },
  ],
  body: `A wallet charges a flat fee for one transfer type and a percentage for another. Tomorrow the business may introduce a festival discount. Where should that change go?

## Two ways to charge for one transfer

Start with ₹1,000. A flat charge of ₹20 makes ₹1,020. A one percent charge makes ₹1,010. Most of the work is identical. Only the answer to “what is the fee?” varies. Give that question a name and let each policy answer it.

~~~unpack
FeePolicy policy = new Flat();
FeePolicy|Interface|A promise about which operation a fee calculator supports. The caller can ask for a fee through this type.
policy|Variable|The checkout uses this name. It does not have to know the calculator’s formula.
new Flat()|Implementation|Create a specific calculator. Its method supplies the flat fee when the checkout asks.
~~~

Now replace the right side with \`new Percent()\`. The call to \`total(1000, policy)\` stays the same, but the object receiving the fee request changes. **Polymorphism** is the ability to send the same request through a common type and get the behaviour of the actual object.

## Start with two examples

For 1,000 paise a flat fee of 20 produces 20, while one percent produces 10. We can name the common question “what is the fee?” without deciding how every fee is calculated.

~~~java
interface FeePolicy {
    long fee(long paise);
}

class FlatFee implements FeePolicy {
    public long fee(long paise) { return 20; }
}

class OnePercent implements FeePolicy {
    public long fee(long paise) { return paise / 100; }
}
~~~

An interface is a contract the caller can depend on. The two classes provide implementations. Here the percentage truncates fractions of a paisa. For 199 paise the answer is 1. A real product needs a documented rounding rule, which is a good interview clarification.

## Watch the method get selected

~~~java
static long total(long amount, FeePolicy policy) {
    return Math.addExact(amount, policy.fee(amount));
}
~~~

The compiler checks that \`FeePolicy\` has a matching method. At runtime, the object supplied determines which implementation runs. \`total(1000, new FlatFee())\` returns 1020. With \`new OnePercent()\` it returns 1010. The caller stays the same. This is runtime polymorphism.

Now imagine adding two methods named \`describe\`, one accepting \`Object\` and one accepting \`FlatFee\`. If a variable is declared as \`Object\` and holds a FlatFee, passing it selects \`describe(Object)\`. **Overload selection happens first, using declared types.** Overriding decides which implementation of that selected method runs.

## Choosing a relationship

A checkout **has a** fee policy. Giving it a field containing a policy is composition. A FlatFee **is a** fee policy. It promises to satisfy the interface. Inheriting code just to avoid copying a few lines often forces unrelated classes to accept promises they cannot keep.

An abstract class can provide construction, protected state and shared behavior. Java allows a class to extend only one class. Multiple interfaces can describe different capabilities. A default interface method can provide shared behavior, but it cannot add per-object instance fields.

> Pehle caller ki zaroorat likho. Agar caller ko bas fee chahiye, toh usko provider aur calculation ke saare details kyun pata hone chahiye?

## Test the contract

Ask whether all implementations must reject negative amounts, whether a fee can exceed the transfer and what happens on overflow. Write the same boundary tests for every policy. Then add a zero-fee promotion without touching \`total\`. A new class is worth its cost when the change actually stays local.

## Run both policies through one checkout

Set a breakpoint inside total. Step into fee twice and watch which implementation the debugger opens. The same line can lead to different methods.

~~~java
public class Checkout {
    interface FeePolicy { long fee(long amount); }
    static class Flat implements FeePolicy {
        public long fee(long amount) { return 20; }
    }
    static class Percent implements FeePolicy {
        public long fee(long amount) { return amount / 100; }
    }
    static long total(long amount, FeePolicy policy) {
        return Math.addExact(amount, policy.fee(amount));
    }

    public static void main(String[] args) throws Exception {
        for (FeePolicy p : new FeePolicy[]{new Flat(), new Percent()}) {
            System.out.println(total(1000, p));
        }
    }
}
~~~

~~~output
1020
1010
~~~

For the first pass through the loop, \`p\` refers to Flat. Inside \`total()\`, \`policy.fee(1000)\` returns 20. Adding that to 1,000 gives 1,020. For the next pass the **same line** calls Percent’s implementation, so the fee is 1,000 / 100 and the total is 1,010.

Try \`total(99, new Percent())\`. The formula divides whole numbers, so 99 / 100 gives 0. The bill is still 99. A customer paying 100 gets a bill of 101. Before changing the formula, agree on the smallest money unit and the rounding rule. Test 99, 100 and 101 against that rule.`,
};
