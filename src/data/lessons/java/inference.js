export default {
  topic: "java",
  id: "inference",
  name: "Target types & inference",
  title: "Why does splitting one line into two break compilation?",
  related: [],
  drills: [
    {
      id: "inference-1",
      section: "Target types & inference",
      title: "Does var mean a variable can change type later?",
      answer:
        "No. Java infers one compile-time type from the initializer. Later assignments must fit that type.",
      followUp: "Can I declare var x = null?",
      reply:
        "No. A bare null gives the compiler no specific type to infer. Give the variable an explicit reference type.",
    },
    {
      id: "inference-2",
      section: "Target types & inference",
      title:
        "Why did fixing the generic type reveal UnsupportedOperationException?",
      answer:
        "Collections.emptyList() gives an unmodifiable empty list. Choosing String only controls element type. It does not make the list writable.",
      followUp: "How can I collect names later?",
      reply:
        "Use a new ArrayList<String>() when the operation needs to add entries.",
      scenario: true,
    },
    {
      id: "inference-3",
      section: "Target types & inference",
      title: "Why can a generic factory infer its type with no inputs?",
      answer:
        "The expected result at an assignment or argument position may constrain the type variable. This is target typing.",
      followUp: "How can I force the choice?",
      reply:
        "Use an explicit type argument such as Collections.<String>emptyList().",
    },
    {
      id: "inference-4",
      section: "Target types & inference",
      title: "How do I read an incompatible bounds diagnostic?",
      answer:
        "Write the required return type above the call and the actual type under each argument. Look for a type that would need to accept an input it cannot represent.",
      followUp: "Would a raw cast fix the contract?",
      reply:
        "It hides useful checks. Change the inputs, the generic signature or the intended output so they agree.",
      scenario: true,
    },
    {
      id: "inference-5",
      section: "Target types & inference",
      title: "Can the compiler infer more than one bound at a time?",
      answer:
        "Yes. It can infer a type satisfying several constraints, sometimes an intersection of common supertypes. The inferred type need not have a simple class name.",
      followUp: "Will printing getClass() reveal that inferred type?",
      reply:
        "No. That prints the runtime class of the actual object selected on this call.",
    },
  ],
  check: [
    "Which declaration gives an empty list a String element type without a cast?",
    1,
    [
      "var names = Collections.emptyList()",
      "There is no String clue in this initializer.",
    ],
    [
      "List<String> names = Collections.emptyList()",
      "The left side supplies the target type.",
    ],
    [
      "Object names = Collections.emptyList()",
      "The target is too broad and the variable exposes only Object operations.",
    ],
  ],
  body: `A colleague passes an empty list to a method that sends receipts. It compiles. You extract the list into a local variable so you can inspect it in a debugger. Suddenly the compiler says it cannot convert a list of Object to a list of String. There was never a single item in the list. Where did Object come from?

## Find the missing clue

~~~java
static void send(List<String> names) {}

// Inside a method
send(Collections.emptyList()); // works
var names = Collections.emptyList();
send(names);                    // fails
~~~

The library method has the shape \`static <T> List<T> emptyList()\`. There are no arguments from which to learn T. In the first call, the parameter type of \`send()\` supplies another clue. The result must fit \`List<String>\`. This expected type is called the **target type**.

~~~sequence
Direct call|String|The send parameter tells the compiler to infer an empty list of strings.
Extract with var|Object|The initializer has no input elements and no target element type. Java infers the general type Object here.
Later call|Rejected|The local variable already has a fixed type. The next line cannot change the earlier inference.
~~~

> Socho compiler pehli line padh raha hai. Agar na input mein koi naam hai, na left side par \`String\` likha hai, toh uske paas \`String\` chunne ka clue kahan se aayega?

A \`List<Object>\` could contain an integer tomorrow. A recipient expecting only strings cannot safely read that list. The compiler checks the declared types, even for an empty list.

## Put the information back

~~~unpack
var names = Collections.<String>emptyList();
var|Local type inference|The variable gets a fixed type from the initializer.
Collections.|Utility class|The dot selects a static method on the class.
<String>emptyList()|Explicit type argument|Ask for an empty list whose element type is String. This is sometimes called a type witness.
~~~

Writing \`List<String> names = Collections.emptyList();\` works too. The explicit variable type gives the right-hand side a target. Choose the version a teammate can read most easily.

## Combine two inputs with one result type

~~~java
import java.util.*;

public class TypeClues {
    static void send(List<String> names) {
        System.out.println("Recipients " + names.size());
    }
    static <T> T choose(boolean first, T a, T b) {
        return first ? a : b;
    }

    public static void main(String[] args) throws Exception {
        send(Collections.emptyList());
        var names = Collections.<String>emptyList();
        send(names);
        Number value = choose(false, Integer.valueOf(2), Double.valueOf(3.5));
        System.out.println(value.doubleValue());
        List<Number> amounts = Arrays.asList(2, 3.5);
        System.out.println(amounts);
    }
}
~~~

~~~output
Recipients 0
Recipients 0
3.5
[2, 3.5]
~~~

In \`choose()\` both arguments must fit T and the result must fit Number. Integer and Double are both numbers. The returned object here is a Double because the first argument is false. There is no runtime search for a common class. The compiler can reason about several bounds at once.

Change the result variable from Number to Integer. Now the type would have to accept a Double while producing an Integer. The compiler can report **inference variable T has incompatible bounds**. Underline each input type and the required output before adding any casts.

## Debug a lambda with no target

~~~java
// var size = text -> text.length();  // no target interface
java.util.function.ToIntFunction<String> size = text -> text.length();
System.out.println(size.applyAsInt("Ana"));
~~~

A lambda needs an interface that tells Java the input types and expected result. Here \`ToIntFunction<String>\` supplies String as the input and int as the output. The call prints 3. Two unrelated overloads accepting similar functional interfaces may leave that choice ambiguous. Assign the lambda to the intended interface first.`,
};
