export default {
  topic: "java",
  id: "wrappers",
  name: "Boxing & decimal money",
  title: "When a number can be missing",
  related: [],
  drills: [
    {
      id: "wrappers-1",
      section: "Boxing & decimal money",
      title: "Why can == appear to work on small boxed integers?",
      answer:
        "Some boxed values are cached. Two references can point at one cached object. Use Objects.equals for nullable wrapper values.",
      followUp: "What happens when one side is an int?",
      reply:
        "The Integer can be unboxed for numeric comparison and null then fails.",
    },
    {
      id: "wrappers-2",
      section: "Boxing & decimal money",
      title: "What is the difference between parseInt and valueOf on text?",
      answer:
        "Integer.parseInt returns a primitive int and Integer.valueOf returns an Integer. Both reject invalid integer text.",
      followUp: "Does parseInt remove spaces?",
      reply:
        "No. Strip permitted whitespace first and validate the permitted range.",
    },
    {
      id: "wrappers-3",
      section: "Boxing & decimal money",
      title: "Why does new BigDecimal(0.1) surprise me?",
      answer:
        "It captures the exact decimal expansion of an already approximated binary double. Parse the original decimal string when available.",
      followUp: "Does valueOf(double) help?",
      reply:
        "It converts through the double’s canonical string but cannot recover precision already lost earlier.",
      scenario: true,
    },
    {
      id: "wrappers-4",
      section: "Boxing & decimal money",
      title: "How does BigInteger differ from BigDecimal?",
      answer:
        "BigInteger represents arbitrarily large whole numbers within resource limits. BigDecimal also represents a decimal scale.",
      followUp: "Are these objects mutable?",
      reply:
        "Both are immutable. Assign the returned result of operations such as add.",
    },
  ],
  check: [
    "Which value fails when unboxed to int?",
    1,
    ["Integer.valueOf(0)", "Zero is an ordinary value."],
    ["A null Integer", "There is no object from which to read a number."],
    ["Integer.valueOf(-1)", "Negative values can be unboxed."],
  ],
  body: `A wallet receives a discount of zero for one customer and no discount field for another. Zero is a known quantity. Missing data may mean a pricing service failed. Model that distinction before doing arithmetic.

## Move between values and objects

An int stores a primitive whole number. Integer is a reference type that can be null. Java can box an int into an Integer automatically and unbox it to call arithmetic instructions. Collections such as List use reference types, so a list of counts uses Integer.

Unboxing null throws NullPointerException. The expression \`discount + 1\` contains a hidden call like \`discount.intValue()\`. A reference comparison between two wrappers can also surprise you because some boxed objects are cached.

## Represent decimal values explicitly

~~~java
import java.math.*;
import java.util.Objects;

public class Invoice {
    public static void main(String[] args) throws Exception {
        Integer discount = null;
        int applied = Objects.requireNonNullElse(discount, 0);
        System.out.println(applied);
        BigDecimal price = new BigDecimal("10.00");
        BigDecimal third = price.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP);
        System.out.println(third);
        System.out.println(third.multiply(BigDecimal.valueOf(3)));
        System.out.println(price.compareTo(new BigDecimal("10.0")));
    }
}
~~~

~~~output
0
3.33
9.99
0
~~~

Here the business rule explicitly allows a missing discount to mean zero. Dividing ₹10 among three people exposes a separate problem. Three rounded shares sum to ₹9.99. Allocate the remaining paise to one share using a documented rule and verify that the sum returns to ₹10.

> Zero discount ka matlab price pata hai. Missing discount ka matlab ho sakta hai ki service se jawab hi nahi aaya. Pehle business rule samjho.

## Debug a non-terminating decimal

Remove the scale and rounding mode from the divide call. One third repeats forever in decimal, so the exact divide throws ArithmeticException. Decide how many places to keep and how to round at the business boundary. For a single currency with fixed minor units, long paise and checked arithmetic can be simpler.`,
};
