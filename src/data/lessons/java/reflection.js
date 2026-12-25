export default {
  topic: "java",
  id: "reflection",
  name: "Annotations & reflection",
  title: "How a framework finds a method",
  related: [],
  drills: [
    {
      id: "reflection-1",
      section: "Annotations & reflection",
      title: "How do getMethod and getDeclaredMethod differ?",
      answer:
        "getMethod searches for public methods including inherited ones. getDeclaredMethod checks a specific class and can find non-public declarations.",
      followUp: "Does finding a method grant permission to invoke it?",
      reply: "No. Visibility and module access still apply.",
    },
    {
      id: "reflection-2",
      section: "Annotations & reflection",
      title: "Why do parameter names appear as arg0 and arg1?",
      answer:
        "The class may lack parameter-name metadata. Compile with javac -parameters and inspect Parameter.isNamePresent.",
      followUp: "Is debug line information enough?",
      reply: "No. Reflective parameter names use their own metadata.",
      scenario: true,
    },
    {
      id: "reflection-3",
      section: "Annotations & reflection",
      title: "Does Override require runtime retention?",
      answer:
        "No. It lets the compiler check whether a declaration really overrides a method.",
      followUp: "When is runtime retention useful?",
      reply:
        "A framework discovering annotated handlers at startup needs that metadata during execution.",
    },
    {
      id: "reflection-4",
      section: "Annotations & reflection",
      title: "How can I instantiate a class dynamically?",
      answer:
        "Obtain the intended constructor with getDeclaredConstructor and use newInstance with validated arguments.",
      followUp: "What is simpler for a known type?",
      reply:
        "A direct constructor or explicit factory is easier to check at compile time.",
    },
  ],
  check: [
    "Which retention makes the route visible through getAnnotation?",
    1,
    ["SOURCE", "The metadata is gone after compilation."],
    ["RUNTIME", "Reflection can read the annotation at runtime."],
    ["CLASS alone", "Ordinary runtime reflection will not see it."],
  ],
  body: `You annotate a method and a framework discovers it. Nothing runs just because you typed an annotation. Another piece of code has to read the metadata and decide what to do.

## Decide when metadata is visible

SOURCE retention ends at compilation. CLASS metadata can reach a class file but is not ordinarily visible through runtime reflection. RUNTIME makes an annotation available to reflective code. Target restricts where the compiler accepts it.

A Class object represents runtime type information. Reflection can inspect types and invoke methods. Keep the set of eligible classes under application control and validate signatures before invoking them.

## Build a tiny route scanner

~~~java
import java.lang.annotation.*;

public class RouteScan {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface Route { String value(); }
    static class Catalog {
        @Route("/books")
        public String list() { return "Java, SQL"; }
    }

    public static void main(String[] args) throws Exception {
        var type = Catalog.class;
        var method = type.getDeclaredMethod("list");
        Route route = method.getAnnotation(Route.class);
        System.out.println(route.value());
        var instance = type.getDeclaredConstructor().newInstance();
        System.out.println(method.invoke(instance));
    }
}
~~~

~~~output
/books
Java, SQL
~~~

The lookup uses the method name and zero parameters. The annotation provides a path. Creating an instance and invoking the method are separate operations. A real framework could scan once at startup and cache its handlers.

> Annotation sirf information rakhta hai. Method ko dhoondhne aur chalane ka kaam scanner ka hai.

## Debug missing metadata

Change the retention to CLASS and rerun. getAnnotation now returns null. Inspect retention, the exact overload, and whether you are examining a proxy instead of its target. Test isAnnotationPresent before assuming metadata exists.

If invocation throws InvocationTargetException, examine the cause for the actual application failure. Module boundaries may restrict reflective access. Keep public contracts explicit.`,
};
