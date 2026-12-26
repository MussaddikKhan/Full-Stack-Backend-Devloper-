export default {
  topic: "java",
  id: "lambdas",
  name: "Java 8 & lambdas",
  title: "Java 8 from the first lambda",
  related: ["lambda", "optional"],
  drills: [
    {
      id: "lambdas-1",
      section: "Java 8 & lambdas",
      title: "Can a functional interface have several methods?",
      answer:
        "It can have default, static and compatible inherited methods while retaining one logical abstract contract. @FunctionalInterface asks the compiler to verify this.",
      followUp: "Does a lambda need that annotation?",
      reply: "No. It needs a compatible target functional interface.",
    },
    {
      id: "lambdas-2",
      section: "Java 8 & lambdas",
      scenario: true,
      title: "Why does assigning a lambda to var fail without more context?",
      answer:
        "A lambda needs a target functional interface. With var alone Java lacks the required parameter and return contract.",
      followUp: "What declaration works?",
      reply:
        "Predicate<String> empty = s -> s.isEmpty(). The target supplies the missing types.",
    },
    {
      id: "lambdas-3",
      section: "Java 8 & lambdas",
      title: "How do map() and flatMap() differ on Optional?",
      answer:
        "If a book is present, book.map(Book::title) takes a title and wraps the result in an Optional. If the next method already returns an Optional, use flatMap() so you have just one level to inspect. An empty book skips both functions.",
      followUp: "How do you follow a possibly absent author?",
      reply:
        "Use book.flatMap(Book::findAuthor) if findAuthor() returns Optional<Author>.",
    },
    {
      id: "lambdas-4",
      section: "Java 8 & lambdas",
      title: "What problem did default methods solve in Java 8?",
      answer:
        "They let interfaces evolve with shared behavior, such as forEach(), without requiring every existing implementation to add the method immediately.",
      followUp: "Can default methods hold per-instance fields?",
      reply:
        "An interface cannot declare mutable per-instance fields. Behavior can use abstract methods supplied by implementing classes.",
    },
    {
      id: "lambdas-5",
      section: "Java 8 & lambdas",
      scenario: true,
      title: "Why does a library fine change near midnight on another server?",
      answer:
        "The servers may use different default zones. Define the library zone and calculate the due date from a clock in that zone.",
      followUp: "Why inject a Clock?",
      reply:
        "It makes midnight, month-end and daylight-saving boundary tests reproducible without waiting for real time.",
    },
  ],
  body: `Start with a plain rule. We want the names of books that are still available. Tomorrow we may want the same search for books published this year. The loop stays the same while the condition changes. Java 8 lets us pass that condition as a value.

## Write a rule you can hand to a method

Start small. A book with an empty title should be left out. When you read the next line, put your finger over everything before the arrow and ask what the remaining expression needs. It needs one title and produces a yes or no answer.

~~~unpack
Predicate<String> valid = s -> !s.isEmpty();
Predicate<String>|Functional interface|A type with one job, take a String and answer true or false. The method for asking is called test().
s|Parameter|A temporary name for the title supplied later. Java knows s is a String from the type on the left.
!s.isEmpty()|Function body|Ask whether the title is empty, then reverse that answer with the exclamation mark. A nonempty title passes.
~~~

The declaration saves the rule. It checks no titles yet. Call \`valid.test("Java")\` and the expression becomes \`!"Java".isEmpty()\`, which is true. Call \`valid.test("")\` and it is false. Can a title made of spaces slip through? Yes. If that matters, use \`isBlank()\` on Java 11 or later.

## A method that receives a rule

~~~java
static List<String> select(List<String> titles,
                           Predicate<String> keep) {
    List<String> result = new ArrayList<>();
    for (String title : titles) {
        if (keep.test(title)) result.add(title);
    }
    return result;
}
~~~

Import \`java.util.*\` and \`java.util.function.*\`. A Predicate is an interface whose single abstract method takes one input and returns a boolean. This method visits each title and asks the supplied predicate whether to keep it. Now supply the actual rule.

~~~java
List<String> books = Arrays.asList("Java", "SQL", "Java 8");
System.out.println(select(books, name -> name.startsWith("J")));
~~~

Read the arrow as “given name, evaluate this expression”. The compiler knows from Predicate<String> that name is a String and the result must be boolean. The loop tries Java, SQL and Java 8. The output contains Java and Java 8 in that order.

## Learn four shapes

| Interface | Input | Result | Example |
| --- | --- | --- | --- |
| Predicate<T> | A value | boolean | Is the book available? |
| Function<T,R> | A value | Another value | Convert a book to its title |
| Consumer<T> | A value | No result | Print a title |
| Supplier<T> | Nothing | A value | Load a default configuration |

\`String::length\` is a method reference. Where a Function<String,Integer> is expected, it behaves like \`text -> text.length()\`. Use a method reference when the method name makes the intention clearer. Use a lambda when you need extra conditions.

## What a lambda captures

~~~java
String prefix = "J";
Predicate<String> starts = s -> s.startsWith(prefix);
~~~

A local captured by a lambda must be final or effectively final. Reassigning prefix later makes this example fail to compile. A captured reference can still refer to a mutable object. Modifying such an object from several worker threads can cause a race.

> Arrow ko shortcut samajhne se pehle teen baatein bolo. Input kya hai, kaam kya hai, return kya hoga?

## Missing values with Optional

A repository searching by ISBN might return \`Optional<Book>\`. It models zero or one result. \`find(id).map(Book::title).orElse("Unknown")\` transforms a present book into a title and chooses a fallback when absent. Use \`orElseGet()\` if computing the fallback is expensive. Avoid calling get without a guarantee that a value exists.

Java 8 also introduced streams, CompletableFuture, interface default methods and the java.time API. For a due date use LocalDate. For a timestamp shared by systems use Instant. A local appointment needs a zone to identify the actual instant. These choices prevent the server’s default time zone from quietly deciding a user’s deadline.

## Trace the target type

The same method reference shape can mean different things depending on the interface expected. Here each interface names one step in cleaning an imported title.

~~~java
import java.util.function.*;

public class CleanTitle {
    public static void main(String[] args) throws Exception {
        Supplier<String> read = () -> " java ";
        Function<String, String> clean = String::strip;
        Predicate<String> valid = s -> !s.isEmpty();
        Consumer<String> write = System.out::println;
        String title = clean.apply(read.get());
        if (valid.test(title)) write.accept(title);
    }
}
~~~

~~~output
java
~~~

Read \`clean.apply(read.get())\` from the inside out. \`read.get()\` supplies \`" java "\`. \`clean.apply(...)\` calls the String’s \`strip()\` method. The spaces disappear but the lowercase letters remain. That gives us \`"java"\`.

\`valid.test(title)\` asks whether the cleaned text is nonempty. Only when it says yes does \`write.accept(title)\` print the title. You have just seen four different jobs. Supply an input, change it, decide whether to keep it and do something with the result.

Try supplying three spaces. After cleaning, the title is empty. The program exits without printing even a blank line. Put a breakpoint on the condition to confirm that the rule ran. A quiet console can mean the rule worked perfectly.`,
};
