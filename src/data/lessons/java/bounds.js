export default {
  topic: "java",
  id: "bounds",
  name: "Bounds & erasure",
  title: "Keeping a generic method safe after erasure",
  related: [],
  drills: [
    {
      id: "generic-capture",
      section: "Bounds & erasure",
      title: "Why can list.set(0, list.get(1)) fail on List<?>?",
      answer:
        "The compiler can treat separate wildcard expressions as distinct captured types. Introduce a helper with a named type parameter shared by reads and writes.",
      followUp: "What utility swaps two positions?",
      reply:
        "Collections.swap accepts a wildcard list and valid positions if the list supports replacement.",
      scenario: true,
    },
    {
      id: "generic-static",
      section: "Bounds & erasure",
      title: "Why can’t a static field use the class type parameter T?",
      answer:
        "All parameterizations share one runtime class and its static fields. There is no enclosing instance to determine T.",
      followUp: "Can a static method be generic?",
      reply: "Yes. Declare its own type parameters before its return type.",
    },
    {
      id: "bounds-1",
      section: "Bounds & erasure",
      title: "Why can’t I write new T()?",
      answer:
        "A type variable supplies no specific constructor at runtime. Accept a Supplier of T or an explicit factory instead.",
      followUp: "What about new List<String>[10]?",
      reply:
        "Generic element arguments are erased so runtime array stores cannot check them fully. Use nested lists.",
    },
    {
      id: "bounds-2",
      section: "Bounds & erasure",
      title: "How does List<?> differ from List<Object>?",
      answer:
        "A wildcard list contains some unknown element type. A List of Object explicitly accepts objects of any reference type if mutable.",
      followUp: "Can I clear a wildcard list?",
      reply:
        "The type permits it because no element is inserted. The implementation may still reject mutation.",
    },
    {
      id: "bounds-3",
      section: "Bounds & erasure",
      title: "How do I require two capabilities on T?",
      answer:
        "Use an intersection bound such as T extends Number & Comparable<T>. A class bound must come first.",
      followUp: "Can I use two class bounds?",
      reply: "No. Java has single class inheritance.",
      scenario: true,
    },
    {
      id: "bounds-4",
      section: "Bounds & erasure",
      title: "How does heap pollution happen?",
      answer:
        "An unchecked operation lets an object of the wrong type enter a parameterized reference. A later compiler-inserted cast can fail far from the write.",
      followUp: "What compiler flag helps?",
      reply:
        "Compile with -Xlint:unchecked and resolve the earliest unsafe assignment.",
    },
  ],
  check: [
    "What can the compiler call because of the Comparable bound?",
    1,
    ["A no-argument constructor", "The bound promises no constructor."],
    ["compareTo()", "The bound guarantees a compatible comparison."],
    ["An arbitrary domain method", "Only members of the bounds are available."],
  ],
  body: `A method should accept any type whose values can be compared with one another. An unconstrained T provides no compareTo(). Casting every input moves a simple compiler check into production.

## What permission does a type give us?

Write a method that returns the smaller of two values. With 8 and 3 you want 3. With “SQL” and “Java” you want the one that comes first alphabetically. An unknown type called \`T\` might also be a photo. How would Java know which photo is smaller?

~~~unpack
<T extends Comparable<? super T>>
T|Type parameter|Give a name to the type chosen for this call. If both inputs are Integer values, T can stand for Integer.
extends Comparable|Bound|Require a type that offers compareTo(). We now have a way to order its values.
<? super T>|Accepted comparison|The comparison can accept T itself or a parent type. An employee can use a comparison it inherited for all people.
~~~

Inside the method, \`a.compareTo(b)\` returns a negative number when a comes first, zero for a tie and a positive number when b comes first. That is enough to choose one of the original inputs. No conversion to a number or a String is needed.

## Read a bound as a promise

\`T extends Comparable<? super T>\` says a T knows how to compare itself with T or a suitable supertype. Comparable is an interface but type parameter bounds still use extends. The reference to T inside its own bound is known as a recursive bound.

## Let the compiler infer the type

~~~java
public class Smaller {
    static <T extends Comparable<? super T>> T smaller(T a, T b) {
        return a.compareTo(b) <= 0 ? a : b;
    }

    public static void main(String[] args) throws Exception {
        System.out.println(smaller(8, 3));
        System.out.println(smaller("SQL", "Java"));
    }
}
~~~

~~~output
3
Java
~~~

For \`smaller(8, 3)\` Java converts the numbers to Integer objects. Comparing 8 with 3 gives a positive result. The condition \`a.compareTo(b) <= 0\` is false, so the expression chooses b, the number 3.

For \`smaller("SQL", "Java")\` the comparison starts with S and J. S comes later, so the method chooses the second value again. Change the arguments to \`"Java"\` and \`"JavaScript"\`. The shorter matching prefix comes first, so this time it chooses a.

The same method works because each type supplies its own comparison. Mixing \`8\` and \`"3"\` gives no common comparison rule. Decide whether these inputs are numbers or labels first.

> Compiler ko har possible T ke liye method sahi chahiye. Bound lagane se usko guarantee milti hai ki compareTo() available hai.

## Inspect a compiler-generated bridge

Erasure replaces an unbounded parameter with Object and a bounded one with its first bound in ordinary method descriptors. When a class implements Comparable of itself, the compiler may add a synthetic bridge accepting Object and forwarding to the typed method. That preserves overriding after erasure.

Run \`javap -p -c java.lang.Integer\` and compare its compareTo() methods. Look for the argument cast in the bridge. A raw Comparable call with incompatible data can fail there. Fix the raw declaration at its origin.`,
};
