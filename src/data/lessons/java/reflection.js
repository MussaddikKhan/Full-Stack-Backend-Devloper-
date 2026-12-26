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
      title: "How do getMethod() and getDeclaredMethod() differ?",
      answer:
        "getMethod() searches for public methods including inherited ones. getDeclaredMethod() checks a specific class and can find non-public declarations.",
      followUp: "Does finding a method grant permission to invoke it?",
      reply: "No. Visibility and module access still apply.",
    },
    {
      id: "reflection-2",
      section: "Annotations & reflection",
      title: "Why do parameter names appear as arg0 and arg1?",
      answer:
        "The class may lack parameter-name metadata. Compile with javac -parameters and inspect Parameter.isNamePresent().",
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
        "Obtain the intended constructor with getDeclaredConstructor() and use newInstance() with validated arguments.",
      followUp: "What is simpler for a known type?",
      reply:
        "A direct constructor or explicit factory is easier to check at compile time.",
    },
  ],
  check: [
    "Which retention makes the route visible through getAnnotation()?",
    1,
    ["SOURCE", "The metadata is gone after compilation."],
    ["RUNTIME", "Reflection can read the annotation at runtime."],
    ["CLASS alone", "Ordinary runtime reflection will not see it."],
  ],
  body: `You annotate a method and a framework discovers it. Nothing runs just because you typed an annotation. Another piece of code has to read the metadata and decide what to do.

## Find an action by its name

Imagine a web framework reading the label \`@Route("/books")\` above a method. That label describes a route. To make a response, the framework still needs to find the method, read the label and call the method on a suitable object.

~~~unpack
var method = type.getDeclaredMethod("list");
method|Result|A Method object describing the declaration. It can tell you the name, parameters and annotations.
type|Class object|Catalog.class gives us an object representing the Catalog type while our program is running.
.getDeclaredMethod("list")|Lookup|Look in that class for a method named list with no parameters. This step does not run the method.
~~~

~~~sequence
Find|list|If we misspell the name, the lookup throws NoSuchMethodException. The method body is never reached.
Read label|/books|The Route annotation is retained at runtime. Reading it tells us which path matches this action.
Invoke|Java, SQL|Call the method on a Catalog instance. Only now do we get the actual list of books.
~~~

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

The first output, \`/books\`, comes from \`route.value()\`. We have only read the annotation at this point. The catalog has yet to return any titles.

Next \`type.getDeclaredConstructor().newInstance()\` finds the no-argument constructor and creates a Catalog. \`method.invoke(instance)\` finally runs \`list()\` on that object, which returns “Java, SQL”. That distinction explains why merely putting a label on a method cannot make it run.

Rename the method without changing the string in the lookup. The name is ordinary text as far as the compiler is concerned, so compilation succeeds. The lookup then fails at runtime. Check the name and parameter types before investigating the business logic.

> Annotation sirf information rakhta hai. Method ko dhoondhne aur chalane ka kaam scanner ka hai.

## Debug missing metadata

Change the retention to CLASS and rerun. getAnnotation() now returns null. Inspect retention, the exact overload, and whether you are examining a proxy instead of its target. Test isAnnotationPresent() before assuming metadata exists.

If invocation throws InvocationTargetException, examine the cause for the actual application failure. Module boundaries may restrict reflective access. Keep public contracts explicit.`,
};
