export default {
  topic: "java",
  id: "dispatch",
  name: "Overloads & overrides",
  title: "Which method will actually run?",
  related: [],
  drills: [
    {
      id: "dispatch-1",
      section: "Overloads & overrides",
      title: "Can the override narrow the return type?",
      answer:
        "A reference return can be covariant. A method returning Animal can be overridden to return Dog if Dog extends Animal.",
      followUp: "Can the override reduce visibility?",
      reply:
        "No. Callers of the parent contract must still be able to invoke it.",
    },
    {
      id: "dispatch-2",
      section: "Overloads & overrides",
      title: "Why is a null call ambiguous?",
      answer:
        "With unrelated String and Integer overloads, null fits both and neither is more specific. Give the argument a known type or use distinct names.",
      followUp: "What if the overloads take Object and String?",
      reply: "String is more specific so it wins.",
      scenario: true,
    },
    {
      id: "dispatch-3",
      section: "Overloads & overrides",
      title: "Which wins for int when the overloads accept long and Integer?",
      answer:
        "Widening to long is applicable before boxing to Integer is considered.",
      followUp: "Can I force the boxed overload?",
      reply: "Pass an Integer expression explicitly.",
    },
    {
      id: "dispatch-4",
      section: "Overloads & overrides",
      title: "Can two interfaces provide the same default method?",
      answer:
        "Yes. A class inheriting conflicting unrelated defaults must resolve them by overriding the method.",
      followUp: "How do I reuse one implementation?",
      reply:
        "Call the chosen direct interface’s default with InterfaceName.super.method() inside the override.",
    },
    {
      id: "dispatch-5",
      section: "Overloads & overrides",
      title: "Can I override a method and add a checked exception?",
      answer:
        "Only if the new checked exception is allowed by the inherited throws contract. A narrower checked type can be valid.",
      followUp: "Why this restriction?",
      reply:
        "A caller compiled against the parent may be unprepared to handle a new checked failure.",
    },
  ],
  check: [
    "With text declared Object, which signature is selected for show(text)?",
    1,
    ["show(String)", "The runtime string does not change overload resolution."],
    ["show(Object)", "The argument’s declared type chooses the signature."],
    ["Both", "Only one signature is invoked."],
  ],
  body: `A variable holds a premium customer but its declared type is Customer. A discount calculation chooses the basic option. First ask which method signature the compiler selected, then which object received the call.

## Resolve the signature

Overloading uses different parameter lists under one name. The compiler examines the declared receiver and argument types. It first looks for applicable fixed-arity methods without boxing, then allows boxing, and finally considers variable arity. A more specific applicable method can win. Changing only the return type gives no usable overload.

## Resolve the implementation

~~~java
public class Dispatch {
    static class Base {
        String show(Object value) { return "base object"; }
        String show(String value) { return "base string"; }
    }
    static class Child extends Base {
        @Override String show(Object value) { return "child object"; }
    }

    public static void main(String[] args) throws Exception {
        Base printer = new Child();
        Object text = "Java";
        System.out.println(printer.show(text));
        System.out.println(printer.show("Java"));
        System.out.println(printer.show((String) text));
    }
}
~~~

~~~output
child object
base string
base string
~~~

The first argument has type Object. The compiler chooses show(Object), then the receiver selects its Child override. The literal and cast select show(String). Child inherits that implementation unchanged. The cast here is safe because text actually holds a String.

> Pehle argument ka declared type dekho. Usse signature milega. Phir receiver ka actual object dekho. Usse us signature ka implementation milega.

## Debug a missing override

Change the child parameter to Integer. The Override annotation triggers a compilation error. Without it you silently introduce another overload. Check the exact parameter types, access level and checked exceptions before looking for a framework bug.

Static methods are hidden and selected by declared type. Fields are also selected by declared type. A private method is unavailable for overriding and a final method explicitly prevents it.`,
};
