export default {
  topic: "java",
  id: "loaders",
  name: "Class loading & JARs",
  title: "Why code compiles but fails at startup",
  related: [],
  drills: [
    {
      id: "module-exports",
      section: "Class loading & JARs",
      title: "How do exports and opens differ in a module?",
      answer:
        "Exports makes public API types accessible to other modules subject to readability. Opens permits deep reflective access for eligible modules.",
      followUp: "Why scope opens narrowly?",
      reply:
        "It preserves encapsulation outside frameworks that legitimately need reflective access.",
    },
    {
      id: "loaders-1",
      section: "Class loading & JARs",
      title: "Is main a Java keyword?",
      answer:
        "No. In a standard Java 17 application the launcher looks for public static void main with a String array parameter.",
      followUp: "Can main be overloaded?",
      reply:
        "Yes. Other overloads can be called normally but do not replace that launcher entry point.",
    },
    {
      id: "loaders-2",
      section: "Class loading & JARs",
      title: "What is args when I pass no arguments?",
      answer:
        "A normal Java launcher supplies a zero-length String array. Accessing args[0] fails.",
      followUp: "Why might a manual call behave differently?",
      reply: "Another method calling main can pass null explicitly.",
      scenario: true,
    },
    {
      id: "loaders-3",
      section: "Class loading & JARs",
      title: "Why can a class fail to cast to a class with the same name?",
      answer:
        "The defining class loaders can differ. Inspect getClassLoader() on both actual and expected types.",
      followUp: "How can plugins share a contract?",
      reply:
        "Load the shared interface in a common parent and keep private implementations in child loaders.",
    },
    {
      id: "loaders-4",
      section: "Class loading & JARs",
      title: "What is a native method?",
      answer:
        "It declares behavior implemented outside ordinary Java bytecode, often through JNI. The correct native library must be available for the target platform.",
      followUp: "What if the library is missing?",
      reply:
        "An UnsatisfiedLinkError can identify a missing library or unresolved native symbol.",
    },
  ],
  check: [
    "What triggers the static block in the shown program?",
    1,
    ["Reading the class literal", "That does not actively initialize Rates."],
    ["First read of Rates.tax", "It is a nonconstant static field."],
    [
      "Every read of Rates.tax",
      "Successful class initialization does not repeat on each read.",
    ],
  ],
  body: `Your IDE finds a class but the server fails before main can finish. Reinstalling the JDK changes nothing. Compare the class files available during compilation with the ones actually loaded.

## Finding a class and running its setup

Suppose an exchange-rate class prints a message when it first sets up its rates. Your application discovers the class at startup. Does the message have to appear immediately? Java lets code ask for a class without asking it to run its static setup yet.

~~~unpack
Class.forName(name, false, LoadOrder.class.getClassLoader());
Class.forName|Static method|Ask Java for a Class object describing a type named at runtime.
name, false|Name and switch|Use this class name and do not request initialization during this lookup.
LoadOrder.class.getClassLoader()|Loader|Use the component that located our example class to find the requested type as well.
~~~

~~~sequence
Look up|loaded|The class can be found. Its static setup has not printed anything yet.
First field read|initializing|Reading Rates.tax requires this class to be initialized. Its static setup runs and the value becomes 5.
Second read|5 again|The same initialized class supplies the current value. The setup message does not repeat.
~~~

## Separate loading, linking and initialization

A class loader locates bytecode and defines a runtime class. Linking includes verification, preparation of static storage and resolution of symbolic references, some of which can happen lazily. Initialization runs relevant static field initializers and static blocks.

The bootstrap loader handles core platform classes. The platform and application loaders participate in a common delegation arrangement. Runtime class identity includes the binary name and defining loader. Two plugins may therefore load different classes with identical names.

## Load a class without initializing it

~~~java
public class LoadOrder {
    static class Rates {
        static { System.out.println("initializing"); }
        static int tax = 5;
    }

    public static void main(String[] args) throws Exception {
        String name = Rates.class.getName();
        Class.forName(name, false, LoadOrder.class.getClassLoader());
        System.out.println("loaded");
        System.out.println(Rates.tax);
        System.out.println(Rates.tax);
    }
}
~~~

~~~output
loaded
initializing
5
5
~~~

The initial \`Rates.class\` gives us a class object. The lookup with \`false\` does not request initialization. That is why “loaded” appears before “initializing”.

Now watch the first \`System.out.println(Rates.tax)\`. Java must evaluate its argument **before** printing it. Reading this nonconstant static field triggers the static block, which prints “initializing”. Java then sets tax to 5 and the waiting print statement can finally show that number. The second read gets 5 without repeating setup.

Change the second argument of \`Class.forName()\` to \`true\`. The initialization message moves ahead of “loaded”. Nothing has moved in the source file. We changed which operation first requires the class to be ready.

> Compile ke time kaunsi JAR mili aur runtime mein kaunsi JAR load hui, dono ka version aur actual path compare karo.

## Debug the exact failure

| Failure | What to inspect |
|---|---|
| ClassNotFoundException | Explicit name passed to a loader and runtime search path |
| NoClassDefFoundError | Missing required definition or a previous initialization failure |
| NoSuchMethodError | A runtime library with a different binary method signature |
| UnsupportedClassVersionError | Compiler target and runtime version |
| ExceptionInInitializerError | The original failure inside static initialization |

Run \`java -Xlog:class+load=info LoadOrder.java\` and search for Rates. Inspect dependencies with \`jdeps your.jar\` and list contents with \`jar tf your.jar\`. For a packaged class the classpath points to the directory above the package path. A runnable JAR needs the right entry point and access to its dependencies.`,
};
