export default {
  topic: "java",
  id: "linkage",
  name: "Debug NoSuchMethodError",
  title: "The code compiled. Why is the method missing on the server?",
  related: [],
  drills: [
    {
      id: "linkage-1",
      section: "Debug NoSuchMethodError",
      title: "How is NoSuchMethodError different from NoSuchMethodException?",
      answer:
        "The error means a compiled method reference could not be resolved. The checked exception usually comes from a reflective lookup such as getMethod() with an unavailable name or parameter list.",
      followUp: "Which one is inside the wrapper here?",
      reply:
        "The reflected bill() exists. Its own compiled call fails with NoSuchMethodError, which reflection wraps.",
    },
    {
      id: "linkage-2",
      section: "Debug NoSuchMethodError",
      title:
        "Why did adding a dependency break checkout without changing its source?",
      answer:
        "The new dependency may have introduced another version of a shared library. The packaged application can now load a different binary than the one the caller expected.",
      followUp: "What two things would you compare first?",
      reply:
        "The exact requested method descriptor and the actual loaded class's location and descriptor.",
      scenario: true,
    },
    {
      id: "linkage-3",
      section: "Debug NoSuchMethodError",
      title: "Why use a fresh loader on the second call?",
      answer:
        "A class already defined by a loader keeps its runtime identity. Replacing the class file does not update the existing definition.",
      followUp: "What is the normal service equivalent?",
      reply:
        "Deploy a corrected artifact into a fresh process and run the affected operation.",
    },
    {
      id: "linkage-4",
      section: "Debug NoSuchMethodError",
      title:
        "Can I simply catch this error and charge a default shipping rate?",
      answer:
        "That can hide a broken deployment and produce incorrect bills. Fail the affected operation clearly and restore a compatible application and library pair.",
      followUp: "How can CI catch it earlier?",
      reply:
        "Run an integration check against the actual packaged artifact, including a call that resolves the changed method.",
      scenario: true,
    },
    {
      id: "linkage-5",
      section: "Debug NoSuchMethodError",
      title: "Could two Java source methods differ only in return type?",
      answer:
        "No. The source overload rules reject that declaration. The JVM descriptor still includes the return type of each compiled method.",
      followUp: "What does ()J mean?",
      reply:
        "An empty parameter list and a long return value. The old caller requested ()I instead.",
    },
  ],
  check: [
    "Which single change restored the original compiled caller in this lab?",
    1,
    ["Renaming the JAR file", "The descriptor would still return long."],
    [
      "Restoring int cost() in Rate",
      "The library provides the exact descriptor the caller requests.",
    ],
    [
      "Catching all exceptions and returning zero",
      "That would hide the failure and produce the wrong charge.",
    ],
  ],
  body: `A shipping library has a public method named \`cost()\`. Your application compiled against it. You can even see a method with that name in the deployed library. Yet the first checkout fails with \`NoSuchMethodError\`. Look at the return type as carefully as the name.

## Read the error as a request for a precise method

~~~text
java.lang.NoSuchMethodError: 'int Rate.cost()'
    at Checkout.bill(Checkout.java:1)
~~~

The caller's compiled instructions ask for a method owned by Rate, named cost, accepting zero arguments and returning int. A Java source class cannot overload methods using only different return types. The JVM still includes the return type in a **method descriptor**, the compact description stored in compiled code.

~~~unpack
public static int cost()
public static|Modifiers|A public class method can be called here without constructing a Rate.
int|Return type|The compiled caller expects an integer result. Its descriptor uses the letter I.
cost()|Name and parameters|This method takes no arguments. The entire descriptor is ()I.
~~~

## Reconstruct what changed

~~~sequence
Build|()I|The caller compiles against a library where cost() returns int. Its bytecode records that exact dependency.
Deploy|()J|A different Rate class arrives on the server. Its cost() returns long, represented by J.
First use|Missing ()I|The JVM finds Rate but cannot resolve the original method. The failure can surface only when checkout first reaches this call.
~~~

> Dono files mein method ka naam \`cost()\` hai. Purane caller ko \`int\` chahiye tha, server par \`long\` mila. Debug karte waqt poora signature aur loaded JAR dekho.

The compiler can widen an int to a long when compiling suitable source. The JVM cannot rewrite an already compiled call just because the new method looks similar.

## Reproduce the mismatch and repair it

This lab uses the compiler included in a full JDK. It creates a temporary folder, writes two tiny classes and recompiles just the library. Each run of \`bill()\` uses a fresh loader so a previous class cannot hide the change. It removes the temporary files on exit.

~~~java
import java.nio.file.*;
import java.net.URLClassLoader;
import java.net.URL;
import java.lang.reflect.InvocationTargetException;
import javax.tools.ToolProvider;

public class LinkageLab {
    static void build(Path dir, String name, String source) throws Exception {
        Path file = Files.writeString(dir.resolve(name + ".java"), source);
        int status = ToolProvider.getSystemJavaCompiler().run(null, null, null,
            "-classpath", dir.toString(), "-d", dir.toString(), file.toString());
        if (status != 0) throw new IllegalStateException("compile failed");
    }

    static void bill(Path dir) throws Exception {
        URL[] path = {dir.toUri().toURL()};
        try (var loader = new URLClassLoader(path, ClassLoader.getPlatformClassLoader())) {
            var method = loader.loadClass("Checkout").getMethod("bill");
            System.out.println(method.invoke(null));
        } catch (InvocationTargetException failure) {
            if (!(failure.getCause() instanceof NoSuchMethodError)) throw failure;
            System.out.println("NoSuchMethodError");
        }
    }

    public static void main(String[] args) throws Exception {
        Path dir = Files.createTempDirectory("rates-");
        String original = "public class Rate { public static int cost(){return 90;} }";
        try {
            build(dir, "Rate", original);
            build(dir, "Checkout", "public class Checkout { " +
                "public static int bill(){return Rate.cost();} }");
            build(dir, "Rate", original.replace("int cost", "long cost"));
            bill(dir);
            build(dir, "Rate", original);
            bill(dir);
        } finally {
            for (String name : new String[]{"Rate", "Checkout"}) {
                Files.deleteIfExists(dir.resolve(name + ".java"));
                Files.deleteIfExists(dir.resolve(name + ".class"));
            }
            Files.deleteIfExists(dir);
        }
    }
}
~~~

~~~output
NoSuchMethodError
90
~~~

Reflection wraps failures inside \`InvocationTargetException\`. We inspect its cause to find the real linkage problem. The second call restores the original library without touching the caller and prints 90. That single change isolates the mismatch.

## Find the wrong JAR in a service

1. Save the complete message with its return type and the first call site in your code. Which operation triggered the error?
2. In a controlled reproduction use \`java -Xlog:class+load=info -jar app.jar\`. Search for the fully qualified class name and the source it was loaded from. A dependency list alone cannot tell you which copy a loader chose.
3. Run \`javap -classpath actual.jar -s shop.Rate\` with your real library path and class name. Compare the descriptor with the method requested by the caller. Use \`mvn dependency:tree\` to see which dependency introduced that version.
4. Align the runtime library with the caller, or update and rebuild the caller against the new API. Test the packaged artifact in a fresh process and exercise the failing endpoint. A successful startup alone may miss lazy resolution.`,
};
