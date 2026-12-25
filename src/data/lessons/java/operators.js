export default {
  topic: "java",
  id: "operators",
  name: "Types, operators & loops",
  title: "Why a correct-looking calculation gives zero",
  related: [],
  drills: [
    {
      id: "switch-flow",
      section: "Types, operators & loops",
      title: "Why does a switch execute two cases?",
      answer:
        "Traditional cases can continue into the next case without a break, return or throw. Inspect the actual control flow and add the missing exit.",
      followUp: "What about String cases?",
      reply:
        "String switch is available since Java 7. In Java 17 an ordinary switch on a null String throws NullPointerException.",
      scenario: true,
    },
    {
      id: "double-zero",
      section: "Types, operators & loops",
      title: "What is the result of 1.0 divided by 0.0?",
      answer:
        "Positive infinity under floating-point rules. Zero divided by floating-point zero gives NaN.",
      followUp: "How should I detect an unusable result?",
      reply:
        "Check Double.isFinite when an application requires a real finite value. Use Double.isNaN for NaN.",
    },
    {
      id: "narrow-cast",
      section: "Types, operators & loops",
      title: "Why does (byte) 258 give 2?",
      answer:
        "Narrowing keeps the lowest eight bits. 258 is 256 plus 2, so only 2 survives in the byte.",
      followUp: "What about converting double to long?",
      reply:
        "An explicit narrowing cast drops the fractional part toward zero for finite in-range values. Check bounds and rounding requirements first.",
      scenario: true,
    },
    {
      id: "operators-1",
      section: "Types, operators & loops",
      title: "Why does byte b = 1 compile but b = b + 1 fail?",
      answer:
        "The literal 1 fits. Ordinary arithmetic promotes b to int, and assigning a general int result back to byte needs a narrowing conversion.",
      followUp: "Why does b += 1 compile?",
      reply:
        "Compound assignment includes that conversion implicitly. Overflow is still possible.",
    },
    {
      id: "operators-2",
      section: "Types, operators & loops",
      title: "How can a long store a wrong product of two ints?",
      answer:
        "The int multiplication can overflow before conversion to long. Cast one operand to long before multiplying.",
      followUp: "How can I detect overflow explicitly?",
      reply:
        "Use Math.multiplyExact with the desired numeric type and handle ArithmeticException.",
      scenario: true,
    },
    {
      id: "operators-3",
      section: "Types, operators & loops",
      title: "What is the difference between i++ and ++i?",
      answer:
        "Both increment i. The postfix expression yields its old value. The prefix expression yields its new value.",
      followUp: "Why can i = i++ leave i unchanged?",
      reply:
        "The assignment writes the old expression value back after the increment.",
    },
    {
      id: "operators-4",
      section: "Types, operators & loops",
      title: "What distinguishes & from && with booleans?",
      answer:
        "Single ampersand evaluates both sides. Double ampersand short-circuits if the first side is false.",
      followUp: "What is the risk for null checks?",
      reply:
        "A method call on the second side can still run on a null reference with single ampersand.",
    },
    {
      id: "operators-5",
      section: "Types, operators & loops",
      title: "How do signed and unsigned shifts differ?",
      answer:
        "Right shift with two greater-than signs copies the sign bit. Three greater-than signs shift zeros into the high end.",
      followUp: "Does Java have unsigned int variables?",
      reply:
        "The int type is signed. Integer supplies unsigned comparison and conversion operations.",
    },
  ],
  check: [
    "What is (double)(3 / 4)?",
    0,
    ["0.0", "The integer division is finished before the cast."],
    ["0.75", "Cast an operand before division for that result."],
    ["1.0", "Integer division truncates instead of rounding to nearest."],
  ],
  body: `A progress bar reports zero after three out of four lessons. The formula looks right. The trouble is the type of the intermediate result. Trace it before changing the display.

## Know what fits in a variable

Java checks variable types at compile time. byte, short, int and long hold signed whole numbers using 8, 16, 32 and 64 bits. A char holds an unsigned UTF-16 code unit. float and double approximate real numbers. A boolean holds true or false.

Fields receive default values such as zero, false and null. A local variable must be definitely assigned before you read it. \`var\` infers one static local type from an initializer. It cannot infer a type from null alone.

## Evaluate the inner expression first

~~~java
public class ProgressMath {
    public static void main(String[] args) throws Exception {
        int done = 3, total = 4;
        double wrong = done / total;
        double ratio = (double) done / total;
        System.out.println(wrong);
        System.out.println(ratio);
        byte points = 127;
        points += 1;
        System.out.println(points);
        for (int i = 0; i < total; i++) {
            if (i == done) break;
            System.out.println(i);
        }
    }
}
~~~

~~~output
0.0
0.75
-128
0
1
2
~~~

Both inputs of the first division are int, so 3 divided by 4 truncates toward zero before assignment converts the result to double. Casting one operand earlier changes the division itself. The compound addition converts the sum back to byte and wraps at 127.

> Division ke baad cast karoge to jo fraction pehle hi kat gaya, woh wapas nahi aayega. Ek number ko divide karne se pehle double banao.

## Trace the loop

Initialize i once. Check i against total before each pass. Break leaves the nearest loop. Continue skips the remainder of this pass and reaches the update in this for loop. The first three iterations print 0, 1, 2. At i equal to 3 the break stops the loop.

Use while when the number of reads is unknown. Use do-while when at least one attempt is required. Write down the condition that eventually becomes false. A continue that bypasses an increment in a while loop can cause an infinite loop.

## Debug the zero case

Set total to zero. Integer division throws ArithmeticException. Floating-point division by zero can give infinity or NaN. Neither defines the product meaning of an empty course. Guard \`total > 0\` first and agree on the fallback. With \`&&\` Java skips the second test when the first is false.`,
};
