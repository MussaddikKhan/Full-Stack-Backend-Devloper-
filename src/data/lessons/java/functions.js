export default {
  topic: "java",
  id: "functions",
  name: "Method references",
  title: "Reading a lambda as a method signature",
  related: [],
  drills: [
    {
      id: "java8-annotations",
      section: "Method references",
      title: "What annotation features arrived in Java 8?",
      answer:
        "Type-use annotations can describe uses of types. Repeatable annotations can appear multiple times on an element. Java 8 also introduced FunctionalInterface.",
      followUp: "Does a nullness annotation enforce checks by itself?",
      reply: "No. A checker or other tool must interpret the metadata.",
    },
    {
      id: "functions-1",
      section: "Method references",
      title: "What are the four common method reference forms?",
      answer:
        "Static method, bound instance method, unbound instance method and constructor. Integer::parseInt, out::println, String::length and ArrayList::new are examples.",
      followUp: "When is a lambda clearer?",
      reply:
        "When parameters need reordering, validation or a small calculation before the call.",
    },
    {
      id: "functions-2",
      section: "Method references",
      title:
        "Why does a checked exception prevent a stream lambda from compiling?",
      answer:
        "The target functional method may declare no matching checked exception. A lambda must satisfy that signature.",
      followUp: "What is a useful fix?",
      reply:
        "Handle the failure at the mapping boundary, return a typed failure result or use an explicit loop that propagates the checked error.",
      scenario: true,
    },
    {
      id: "functions-3",
      section: "Method references",
      title: "How do compose and andThen() differ?",
      answer:
        "For functions f and g, f.andThen(g) runs f first. f.compose(g) runs g first.",
      followUp: "How can I verify the difference?",
      reply:
        "Use operations where order matters, such as adding one and then doubling the value.",
    },
    {
      id: "functions-4",
      section: "Method references",
      title: "What makes a BiFunction different from a Function?",
      answer:
        "It accepts two inputs and produces one output. BinaryOperator is a specialization with one shared type for both inputs and the result.",
      followUp: "Which fits Integer::sum?",
      reply:
        "A BinaryOperator of Integer fits boxed values. IntBinaryOperator works directly with ints.",
    },
  ],
  check: [
    "In String::length assigned to ToIntFunction<String>, where does the String come from?",
    0,
    ["The argument to applyAsInt", "It becomes the receiver of length."],
    ["A new String on every call", "No constructor was referenced."],
    ["A static length method", "String.length is an instance method."],
  ],
  body: `You can measure a word with \`"Java".length()\`. Now we write \`String::length\`, with no word in sight. How will Java know what to measure? Follow the moment the function is called.

## Where did the word Java come from?

A method reference tells Java **which action** to use. A later call supplies the input. Here the action is measuring the length of some text.

~~~unpack
ToIntFunction<String> length = String::length;
ToIntFunction<String>|Interface|Accept a String and return a primitive int. Its one required method is applyAsInt().
length|Variable|The name we give our function. It can be used with many different strings.
String::length|Method reference|For the String supplied later, call its length() method. The equivalent lambda is text -> text.length().
~~~

~~~sequence
Call|“Java”|length.applyAsInt("Java") passes this particular String into the function.
Expand|text.length()|The parameter text now refers to "Java". Running the method asks that String for its length.
Return|4|The function returns an int. Pass "SQL" to the same function and the answer changes to 3.
~~~

## Follow the target type

\`Function<String, Integer>\` has an \`apply()\` method taking a String and returning Integer. \`String::length\` becomes \`s -> s.length()\`. The String is supplied when \`apply()\` runs. \`System.out::println\` instead already has its receiver, the PrintStream held by System.out.

A lambda needs a target functional interface. A single abstract operation provides its parameter and result types. Default and static methods can coexist. The FunctionalInterface annotation is optional but catches accidental introduction of a second unrelated abstract operation.

## Wire a tiny pipeline

~~~java
import java.util.*;
import java.util.function.*;

public class RuleChain {
    public static void main(String[] args) throws Exception {
        Function<String, String> clean = String::strip;
        ToIntFunction<String> length = String::length;
        Predicate<String> present = s -> !s.isEmpty();
        Predicate<String> shortName = s -> length.applyAsInt(s) <= 4;
        Supplier<List<String>> create = ArrayList::new;
        var accepted = create.get();
        for (String raw : List.of(" Java ", "", "Spring")) {
            String name = clean.apply(raw);
            if (present.and(shortName).test(name)) accepted.add(name);
        }
        accepted.forEach(System.out::println);
    }
}
~~~

~~~output
Java
~~~

The call \`create.get()\` runs the constructor referenced by \`ArrayList::new\`. We now have one empty destination. Follow each of the three inputs through \`present.and(shortName).test(name)\`.

| Raw text | After cleaning | What the two tests do |
| --- | --- | --- |
| \`" Java "\` | Java | Present and exactly four letters, so keep it |
| \`""\` | Empty | The first test fails. Java skips the length test |
| \`"Spring"\` | Spring | Present but six letters, so reject it |

Only Java reaches the final print. Try removing \`clean.apply(...)\` and testing the raw text. Java now looks six characters long because spaces count too. The method reference still works. We gave it the wrong version of the input.

> Method reference ko pehle lambda mein khol ke likho. Ab dekhna aasaan hoga ki input kahan se aaya aur kis object par method chala.

## Debug a missing target type

Try \`var f = String::length;\`. The compiler lacks the target signature needed to type the reference. Restore \`ToIntFunction<String> f = String::length;\`. For an overloaded reference, first spell the lambda with explicit parameter types. That often reveals which overload you wanted.

A normal loop controls where to break or continue. With internal iteration the library controls traversal and invokes your function. Returning from a forEach() lambda only returns from that invocation. Use a loop or a short-circuit terminal operation when you need to stop.`,
};
