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
      title: "How do compose and andThen differ?",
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
  body: `You see String double-colon length and know the word “method reference”, but where does the input string come from? Expand it into a lambda, then write the abstract method that receives it.

## Follow the target type

\`Function<String, Integer>\` has an apply method taking a String and returning Integer. \`String::length\` becomes \`s -> s.length()\`. The String is supplied when apply runs. \`System.out::println\` instead already has its receiver, the PrintStream held by System.out.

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

The constructor reference creates one new list when get runs. Java passes both tests. Empty text fails the first, and Spring exceeds four characters. The primitive specialization ToIntFunction returns an int without boxing it into Integer.

> Method reference ko pehle lambda mein khol ke likho. Ab dekhna aasaan hoga ki input kahan se aaya aur kis object par method chala.

## Debug a missing target type

Try \`var f = String::length;\`. The compiler lacks the target signature needed to type the reference. Restore \`ToIntFunction<String> f = String::length;\`. For an overloaded reference, first spell the lambda with explicit parameter types. That often reveals which overload you wanted.

A normal loop controls where to break or continue. With internal iteration the library controls traversal and invokes your function. Returning from a forEach lambda only returns from that invocation. Use a loop or a short-circuit terminal operation when you need to stop.`,
};
