export default {
  topic: "java",
  id: "bridges",
  name: "Inference & bridge methods",
  title: "Why does Java report a method I never wrote?",
  related: [],
  drills: [
    {
      id: "bridges-1",
      section: "Inference & bridge methods",
      title: "Why is save(Object) visible beside save(String)?",
      answer:
        "The compiler emits a forwarding bridge so the erased Sink method reaches the specialized implementation. It casts the argument and delegates.",
      followUp: "Does every generic method need a bridge?",
      reply:
        "No. A bridge is needed when overriding would otherwise lose the required method descriptor. An ordinary generic helper may need none.",
    },
    {
      id: "bridges-2",
      section: "Inference & bridge methods",
      title: "Why does var names = new ArrayList<>() accept a number?",
      answer:
        "There is no type argument or target element type on that line. Java infers ArrayList<Object>. The variable still has a fixed compile-time type.",
      followUp: "What change enforces text?",
      reply:
        "Write var names = new ArrayList<String>() or use List<String> on the left with a diamond on the right.",
      scenario: true,
    },
    {
      id: "bridges-3",
      section: "Inference & bridge methods",
      title: "Does every T become Object after erasure?",
      answer:
        "An unbounded T does. With a bound, Java uses its leftmost bound. For T extending Number, the erased parameter is Number.",
      followUp: "Can reflection ever see type arguments?",
      reply:
        "A declaration can carry generic signature metadata. That does not give every live list a runtime check for its element type.",
    },
    {
      id: "bridges-4",
      section: "Inference & bridge methods",
      title:
        "My annotation scanner finds duplicate handlers. What would you inspect?",
      answer:
        "Print each declaring class, parameter types and isBridge() flag. Resolve a generated bridge to the user method before registering a handler.",
      followUp: "Can I keep one method per name?",
      reply:
        "Overloads can legitimately share a name. Compare signatures and the intended route as well.",
      scenario: true,
    },
    {
      id: "bridges-5",
      section: "Inference & bridge methods",
      title: "Can a cast make a raw list safe for all future calls?",
      answer:
        "A cast to List<String> cannot verify all entries at runtime. Other raw references may also write new values later.",
      followUp: "How do I handle data from an old API?",
      reply:
        "Validate each element as it crosses the boundary, copy accepted entries into a typed collection and expose only that collection.",
    },
  ],
  check: [
    "What parameter type does this program’s generated bridge accept?",
    1,
    ["String", "That is the parameter of the method in our source."],
    [
      "Object",
      "The unbounded interface parameter erases to Object. The bridge checks it before forwarding.",
    ],
    ["Names", "Names is the receiver type. We pass the name as the argument."],
  ],
  body: `Your import service has one method named \`save(String)\`. A debugger shows another one named \`save(Object)\`. The second method even appears in a stack trace. Before blaming a stale build, ask what a caller compiled against the generic interface expects to find.

## Let the caller choose a type

A generic method can describe a relationship between its input and result. Suppose \`static <T> T first(List<T> items)\` returns \`items.get(0)\`. If the argument is a List of String, the compiler can infer that T is String. No search through the list happens at runtime.

~~~unpack
Sink<String> target = new Names();
Sink|Interface|Our contract has one method, save(T value). T is the type the caller agrees to supply.
<String>|Type argument|At this call site Java will allow text. A call with the number 17 is a compile error.
new Names()|Implementation|This object provides a method taking a String. A call through the Sink variable must reach that method too.
~~~

Type inference also uses the expected type of an expression. \`List<String> a = new ArrayList<>();\` gives the diamond a target. \`var b = new ArrayList<>();\` has no such clue and becomes an ArrayList of Object. Adding a String later cannot change the inferred type.

## Follow one call after erasure

A compiled class must still work for callers using the original interface. The unbounded T in \`Sink<T>\` is erased to Object in the JVM method descriptor. The implementation’s String parameter is more specific. Without help the two descriptors would disagree.

~~~sequence
Caller|save(Object)|The caller was compiled against Sink. Its erased method accepts an Object.
Bridge|Cast to String|The compiler inserts a small forwarding method in Names. It checks that the argument can be treated as a String.
Your code|save(String)|The bridge passes the checked value to the method you actually wrote. Only that method prints the name.
~~~

> Caller ke paas \`Sink\` ka contract hai. Tumhari class mein \`save(String)\` hai. Dono ko jodne ke liye compiler ek chhota method khud likhta hai.

## Find the bridge on your own machine

Reflection lets a running program ask which methods a class declares. We pick exactly the one whose parameter is Object and ask whether the compiler marked it as a bridge.

~~~java
import java.util.List;

public class BridgeCall {
    interface Sink<T> { void save(T value); }
    static final class Names implements Sink<String> {
        public void save(String value) {
            System.out.println(value.strip());
        }
    }
    static <T> T first(List<T> items) { return items.get(0); }

    public static void main(String[] args) throws Exception {
        Sink<String> target = new Names();
        String name = first(List.of(" Ana "));
        target.save(name);
        var method = Names.class.getDeclaredMethod("save", Object.class);
        System.out.println(method.isBridge());
        System.out.println(method.isSynthetic());
    }
}
~~~

~~~output
Ana
true
true
~~~

The first call supplies a String. \`strip()\` removes the surrounding spaces. Both flags are true on the generated method. Ask for \`String.class\` instead and both flags become false for our handwritten method.

## Read a confusing ClassCastException

Try the following inside the same main method in a local copy. A raw type leaves out the type argument and removes a useful compiler check.

~~~java
Sink raw = target;
raw.save(17);
~~~

Compile with \`javac -Xlint:unchecked BridgeCall.java\`. The warning points to the unsafe call. At runtime the bridge fails when it tries to convert the Integer to a String. Your breakpoint inside \`save(String)\` never fires. Restore \`Sink<String>\` and the mistake moves back to compile time, where the offending call is easy to find.

A framework scanning methods could now register one handler twice. Check \`method.isBridge()\` and resolve the user declaration when processing annotations.`,
};
