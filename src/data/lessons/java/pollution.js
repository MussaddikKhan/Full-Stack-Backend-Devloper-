export default {
  topic: "java",
  id: "pollution",
  name: "Heap pollution & varargs",
  title: "Why a list of names can suddenly contain a number",
  related: [],
  drills: [
    {
      id: "pollution-1",
      section: "Heap pollution & varargs",
      title:
        "Why did get(0) throw even though the list was built with List.of()?",
      answer:
        "The immutable list itself stayed unchanged. An alias replaced the array slot pointing to it. The later read used the wrong list.",
      followUp: "Would copying the original names fix this?",
      reply:
        "The unsafe array write would still replace the slot. Remove the write or redesign the parameter.",
      scenario: true,
    },
    {
      id: "pollution-2",
      section: "Heap pollution & varargs",
      title: "Why does new List<String>[3] fail to compile?",
      answer:
        "A runtime array must check its component on every write. Java cannot check that each incoming list has String as its type argument.",
      followUp: "Is new List<?>[3] legal?",
      reply:
        "Yes. Any List fits the wildcard, so checking that an incoming object is a List is enough.",
    },
    {
      id: "pollution-3",
      section: "Heap pollution & varargs",
      title: "How do ArrayStoreException and ClassCastException differ here?",
      answer:
        "The first comes from storing the wrong kind of object in a runtime-checked array. The second comes from using a retrieved value as a type it does not have.",
      followUp: "Which line would you inspect first?",
      reply:
        "For an array store inspect the assignment. For a failed cast on read, follow aliases back to earlier writes.",
    },
    {
      id: "pollution-4",
      section: "Heap pollution & varargs",
      title: "Would adding SafeVarargs make the import trustworthy?",
      answer:
        "The annotation cannot prevent the bad write. Review what the method does with the array and whether it escapes to code you cannot inspect.",
      followUp: "Can an ordinary overridable method use the annotation?",
      reply:
        "No. An override could break the promise. The allowed method forms prevent overriding.",
      scenario: true,
    },
    {
      id: "pollution-5",
      section: "Heap pollution & varargs",
      title: "Can heap pollution happen without varargs?",
      answer:
        "Yes. A raw List alias can insert a number into a list originally declared for String values. Unchecked casts can cause similar trouble.",
      followUp: "What can I do when migrating raw code?",
      reply:
        "Compile with unchecked warnings, isolate the raw boundary and validate the entries before sharing them with typed callers.",
    },
  ],
  check: [
    "What happens on alias[0] = List.of(42) in this example?",
    2,
    ["ArrayStoreException immediately", "The stored object is still a List."],
    [
      "The original names list becomes mutable",
      "Replacing the array slot leaves the original list alone.",
    ],
    [
      "The store succeeds and a later String read fails",
      "The array checks only List. The read expects a String.",
    ],
  ],
  body: `The importer breaks on \`String name = names.get(0)\`. You search for \`names.add(42)\` and find no such line. The compiler would reject it anyway. To find the bug we need to look for a second way to reach the same storage.

## A warning that arrives before the exception

Java checks the component type of an array at runtime. An Object array variable can refer to a String array. Trying to put an Integer through that variable throws ArrayStoreException immediately. A list’s generic element argument usually disappears from that runtime check.

~~~unpack
List<String>... groups
List|Interface|Each argument is an ordered collection of entries.
<String>|Promise|The caller expects the entries of every group to be strings.
... groups|Varargs parameter|Inside the method, groups is an array of lists. Its runtime array component can check List but cannot check the String argument.
~~~

A variable of a parameterized type can end up referring to something that does not respect that type. Java calls this **heap pollution**. The word heap here has nothing to do with running out of memory.

## See where the promise breaks

~~~sequence
Before|[Ana]|The first array slot points to a list of names. Read its first entry as a String.
Unsafe alias|[42]|An Object array reference lets the writer replace that slot with another List. The runtime array accepts a list.
Later read|Cast fails|The reader expects String. The compiler inserted a cast after get(0), and the actual value is Integer.
~~~

> Galti tab hui jab numbers wali list andar rakhi gayi. Exception baad mein aaya, jab code ne pehle number ko naam samajh kar padha. Debug karte waqt dono jagah dekho.

## Reproduce it and compare a safer signature

The warning in \`broken()\` is deliberate. The second method receives a list of lists and never exposes an array for somebody to overwrite.

~~~java
import java.util.List;

public class NameImport {
    static String broken(List<String>... groups) {
        Object[] alias = groups;
        alias[0] = List.of(42);
        return groups[0].get(0);
    }
    static String firstName(List<List<String>> groups) {
        return groups.get(0).get(0);
    }

    public static void main(String[] args) throws Exception {
        List<String> names = List.of("Ana");
        try {
            System.out.println(broken(names));
        } catch (ClassCastException ex) {
            System.out.println("Wrong element type");
        }
        System.out.println(firstName(List.of(names)));
    }
}
~~~

~~~output
Wrong element type
Ana
~~~

Why is Ana still available? Only the temporary array slot was replaced. The original \`names\` variable still points to the same one-element list. Draw those two arrows separately and the second print makes sense.

Change the unsafe assignment to \`alias[0] = 42;\`. Now Java catches a different problem immediately. An Integer is not a List, so the array store itself fails. Our catch only handles ClassCastException and the program stops.

## When is SafeVarargs honest?

Use \`javac -Xlint:unchecked -Xlint:varargs NameImport.java\` to see the risky boundary. Check every write and every method receiving the array. A helper that only reads each group and adds its entries to a fresh result can be safe.

\`@SafeVarargs\` is a promise made by the author. It suppresses particular warnings without adding runtime checks. It is allowed on constructors and static, final or private methods. Putting it on \`broken()\` leaves the same bug. Prefer an ordinary collection parameter when the caller already has a collection.`,
};
