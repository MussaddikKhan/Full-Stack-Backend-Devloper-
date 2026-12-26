export default {
  topic: "java",
  id: "values",
  name: "Variables & methods",
  title: "Values, decisions and methods",
  related: ["pass", "boxing", "money"],
  drills: [
    {
      id: "values-1",
      section: "Variables & methods",
      title: "What is the difference between a primitive and its wrapper?",
      answer:
        "int directly represents an integer. Integer is an object type that can hold a corresponding value or be referenced through a nullable variable. Generic lists use Integer.",
      followUp: "Why avoid nullable numbers for required balances?",
      reply:
        "Missing data and a real zero mean different things. Validate at entry and choose an explicit domain rule.",
    },
    {
      id: "values-2",
      section: "Variables & methods",
      scenario: true,
      title: "Why does 5 divided by 2 become 2 even in a double variable?",
      answer:
        "Both operands are integers. Java performs integer division first and converts the result to 2.0 afterwards.",
      followUp: "How do I get 2.5?",
      reply:
        "Use a floating operand such as 5.0. For financial division choose an explicit decimal scale and rounding mode.",
    },
    {
      id: "values-3",
      section: "Variables & methods",
      scenario: true,
      title: "Why does long total = 100000 * 100000 give a wrong result?",
      answer:
        "Both operands are int, so the multiplication overflows before the assignment to long.",
      followUp: "How do you prevent it?",
      reply:
        "Use 100000L for one operand. For operations that might exceed even a long use checked arithmetic or an appropriate arbitrary precision type.",
    },
    {
      id: "values-4",
      section: "Variables & methods",
      title: "How does short-circuit evaluation avoid a null access?",
      answer:
        "With x != null && x.isReady(), the right side runs only when the left side is true.",
      followUp: "Does a single ampersand behave the same?",
      reply:
        "For boolean operands a single ampersand evaluates both sides, so the second expression could fail.",
    },
    {
      id: "values-5",
      section: "Variables & methods",
      title:
        "Why can an unassigned field read as zero while a local variable fails compilation?",
      answer:
        "Instance and static fields receive default values. Local variables must be definitely assigned before use.",
      followUp: "What is the default for a reference field?",
      reply:
        "Null. The JVM does not construct a referenced object automatically.",
    },
  ],
  body: `A wallet has ₹500. Someone asks to spend ₹600. The subtraction works perfectly and produces a result the business cannot accept. Let’s teach the program which inputs are allowed.

## Find the last amount that should work

You have ₹500 and the rule says you can spend the whole balance. What should happen for ₹499, ₹500 and ₹501? Working this out first catches a mistake that looks tiny in code and matters a lot to the customer.

~~~unpack
if (charge <= 0 || charge > balance) throw new IllegalArgumentException();
charge <= 0|First condition|Reject a payment of zero or less. Subtracting a negative charge would actually add money.
charge > balance|Second condition|Reject anything bigger than the balance. Equality is allowed, which is why there is no equals sign here.
throw|Keyword|Stop this path and report the invalid request. The subtraction below this line will be skipped.
~~~

The two vertical bars mean **or**. If either check is true, the charge is refused. Try changing \`>\` to \`>=\`. The ₹499 and ₹501 cases still behave correctly. Only the customer trying to spend exactly ₹500 catches your mistake. That is why engineers test both sides of a boundary and the boundary itself.

## Pick a representation

A variable is a name for a value of a particular type. \`int\` and \`long\` hold signed whole numbers. \`boolean\` has two values, true and false. A \`double\` approximates real numbers in binary. Some decimal fractions, including 0.1, have no exact finite binary representation.

Represent ₹12.50 as 1,250 paise. Then a balance and a charge are both integers measured in the same units. A \`long\` gives more headroom than an \`int\`. It still has limits. For an addition that must never wrap, consider \`Math.addExact()\` and decide how the application should handle a rejected operation.

## Write one business rule

A method names a calculation. The values inside its parentheses are inputs. A return statement sends a result to the caller and ends this call. Put this method inside a class, outside \`main()\`.

~~~java
static long remaining(long balance, long charge) {
    if (charge <= 0 || charge > balance) {
        throw new IllegalArgumentException("Invalid charge");
    }
    return balance - charge;
}
~~~

The two vertical bars mean “or”. If either condition is true, the method signals an error. It cannot reach the subtraction. Trace \`remaining(500, 500)\`. Zero is a valid result because the rule rejects only a charge **greater** than the balance. Changing \`>\` to \`>=\` would quietly block spending the exact balance.

| Balance | Charge | Result |
| --- | --- | --- |
| 500 | 120 | 380 |
| 500 | 500 | 0 |
| 500 | 501 | Rejected |
| 500 | -1 | Rejected before it can increase the balance |

## What gets copied?

~~~java
long amount = 500;
remaining(amount, 120);
System.out.println(amount);
~~~

This prints 500. A copy of the number went into the method. The caller ignored its return value. To keep the result, assign \`amount = remaining(amount, 120)\`.

Now an array holds several balances. A variable holding an array contains a **reference**, a value that points to an object. We can copy that value too.

~~~java
long[] a = {500, 900};
long[] b = a;
b[0] = 380;
b = new long[] {10};
System.out.println(a[0]);
~~~

Both variables initially refer to the same array. Editing its first slot through b changes what a sees. Reassigning b later redirects only b. The output is 380. The same reasoning applies when a reference is passed to a method.

> Do logon ke paas ek hi locker ki chaabi hai. Locker ke andar change dono ko dikhega. Apni chaabi badalne se doosre ki chaabi nahi badalti.

## Repeat safely

For several charges use \`for (long charge : charges)\` to visit each element in order. If you reassign the balance on every iteration, a failure halfway leaves earlier changes in your local calculation. Decide whether a batch must succeed together before publishing any new balance.

**Try it.** Start at 500 with charges 100, 250, 200. The temporary values are 400 and 150, then the last charge fails. If the whole batch must succeed, compute in a local variable and publish only after the loop succeeds. Later, a database transaction will extend this idea to multiple writes.

## Debug the exact-balance boundary

Set a breakpoint inside the loop. Step into remaining for each charge and watch which branch returns a number. In a debugger, Step Over runs the current call while Step Into shows its body.

~~~java
public class Charges {
    static long remaining(long balance, long charge) {
        if (charge <= 0 || charge > balance)
            throw new IllegalArgumentException("Invalid charge");
        return balance - charge;
    }

    public static void main(String[] args) throws Exception {
        for (long charge : new long[]{0, 499, 500, 501}) {
            try {
                System.out.println(remaining(500, charge));
            } catch (IllegalArgumentException ex) {
                System.out.println(ex.getMessage());
            }
        }
    }
}
~~~

~~~output
Invalid charge
1
0
Invalid charge
~~~

Read each output line as a **separate customer starting with 500**. The loop calls \`remaining(500, charge)\` each time. It never carries the previous answer into the next account.

| Charge | Decision | Result |
| --- | --- | --- |
| 0 | First check fails the payment | Invalid charge |
| 499 | Both conditions are false. Subtract 499 | 1 |
| 500 | Equality is allowed. Subtract 500 | 0 |
| 501 | The charge exceeds the available balance | Invalid charge |

The \`catch\` is inside the loop. That explains why a rejected first payment does not prevent the other three tests. Move the whole loop inside a single \`try\` and put the catch after it. The first exception now leaves the loop altogether. You have changed the behaviour without touching the payment rule.`,
};
