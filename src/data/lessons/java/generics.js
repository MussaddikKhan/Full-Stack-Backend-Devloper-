export default {
  topic: "java",
  id: "generics",
  name: "Generics & type safety",
  title: "Reading generic types without guessing",
  related: ["generics", "pecs"],
  drills: [
    {
      id: "generics-1",
      section: "Generics & type safety",
      title:
        "Can two methods differ only by List of Book versus List of Member?",
      answer:
        "No. Both parameter types erase to List, causing a signature clash.",
      followUp: "What is a clearer alternative?",
      reply:
        "Use meaningful names such as saveBooks and saveMembers, or share one generic operation when the behavior really is identical.",
    },
    {
      id: "generics-2",
      section: "Generics & type safety",
      title: "How does List<?> differ from a raw List?",
      answer:
        "The wildcard preserves type checking for an unknown element type. Raw types permit unsafe operations with warnings.",
      followUp: "Can I call clear on a wildcard list?",
      reply:
        "The type permits clearing because it inserts no incompatible value. The list implementation may still forbid mutation.",
    },
    {
      id: "generics-3",
      section: "Generics & type safety",
      title: "Why can’t I create new T() inside an ordinary generic method?",
      answer:
        "The concrete type and a usable constructor are not guaranteed at runtime.",
      followUp: "How can a caller supply construction?",
      reply:
        "Pass a Supplier<T> such as Book::new when the constructor fits. That also permits custom construction rules.",
    },
    {
      id: "generics-4",
      section: "Generics & type safety",
      scenario: true,
      title:
        "Why do some incorrect array assignments fail at runtime instead of compilation?",
      answer:
        "Arrays are covariant. An Integer array may be referenced as Number[], but the runtime array still checks each stored element.",
      followUp: "What happens if I store a Double?",
      reply:
        "It throws ArrayStoreException. Generic collections usually reject the analogous unsafe assignment at compile time.",
    },
  ],
  body: `A library stores book IDs and student names. Both are lists. Accidentally adding a student name to the ID list should fail while you write the code, before a real borrower hits the endpoint.

## Why add angle brackets?

With a raw List, a caller can insert values of unrelated types. A later cast to Integer may fail far away from the bad insertion. \`List<Integer>\` tells the compiler which values are valid. In \`new ArrayList<>()\` the empty diamond lets the compiler infer the type from the surrounding code.

A type parameter is a placeholder shared by parts of a signature. In this method the input element type and the return type must agree.

~~~java
static <T> T first(List<T> values) {
    if (values.isEmpty()) throw new IllegalArgumentException();
    return values.get(0);
}
~~~

Passing \`List<String>\` produces a String result without a cast. \`T\` is a conventional name, not a keyword. If we need numeric methods, \`<T extends Number>\` limits the allowed family and makes Number operations available.

## Why a list of integers is not a list of numbers

Integer is a subtype of Number. Suppose Java let you assign \`List<Integer>\` to a \`List<Number>\` variable. Through that second variable, you could append 3.14 as a Double. The original caller would then read a Double where the compiler had promised an Integer. Java rejects this assignment to protect the original caller.

## Read the direction of data

~~~java
static <T> void moveAll(List<? extends T> from,
                        List<? super T> into) {
    for (T value : from) into.add(value);
}
~~~

Use an Integer source and a Number destination. The source produces values that can be treated as T. The destination accepts T and might hold other values too. Reading the destination only guarantees Object without more information.

| Declaration | Safe read | Safe addition |
| --- | --- | --- |
| List<Integer> | Integer | Integer |
| List<? extends Number> | Number | No arbitrary non-null number |
| List<? super Integer> | Object | Integer |

The table describes type safety. An unmodifiable list can still reject an otherwise valid addition at runtime.

> Source se value nikalni hai, destination mein daalni hai. Pehle arrow banao, phir extends aur super choose karo.

## Where types disappear

Much generic type checking happens during compilation. Under **type erasure**, the runtime usually sees a List rather than a distinct class for every element type. You cannot generally ask whether an arbitrary object is a \`List<String>\` using instanceof. Check \`List<?>\` and validate elements at an untyped boundary.

This is why JSON conversion tools sometimes ask for a type token when reading a list of books. Providing only List.class leaves the element type unspecified. The library needs extra metadata to construct Book instances.

## Compile a small transfer

Read the signature once with T replaced by Integer. A source producing integers can feed a destination accepting any Number.

~~~java
import java.util.*;

public class MoveValues {
    static <T> void moveAll(List<? extends T> from, List<? super T> into) {
        for (T item : from) into.add(item);
    }

    public static void main(String[] args) throws Exception {
        List<Integer> ids = List.of(4, 7);
        List<Number> result = new ArrayList<>();
        result.add(2.5);
        moveAll(ids, result);
        System.out.println(result);
    }
}
~~~

~~~output
[2.5, 4, 7]
~~~

Now swap the arguments. The compiler cannot promise that a Double can enter a List of Integer. Read the incompatible bounds in the first compiler error and trace them back to the arguments. Restore their order instead of adding an unchecked cast.`,
};
