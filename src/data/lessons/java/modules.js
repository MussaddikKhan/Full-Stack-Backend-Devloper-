export default {
  topic: "java",
  id: "modules",
  name: "Java modules & boundaries",
  title: "Why is a public class still inaccessible?",
  related: [],
  drills: [
    {
      id: "modules-1",
      section: "Java modules & boundaries",
      title: "Do I have to declare requires java.base in every module?",
      answer:
        "No. Ordinary named modules already depend on java.base. It contains everyday types such as String and Object.",
      followUp: "What about JDBC?",
      reply:
        "A named application directly using java.sql.Connection should declare requires java.sql.",
    },
    {
      id: "modules-2",
      section: "Java modules & boundaries",
      title:
        "Why did a mapping framework fail with InaccessibleObjectException?",
      answer:
        "The framework tried deep reflection against a package that was not open to its module. A public export alone may be insufficient.",
      followUp: "Should I open the entire application?",
      reply:
        "Prefer a targeted opens declaration for the model package and the actual framework module, or use a supported public API.",
      scenario: true,
    },
    {
      id: "modules-3",
      section: "Java modules & boundaries",
      title: "When should I use requires transitive?",
      answer:
        "If a library exposes another module's types through its own public API, a transitive requirement can make that dependency readable to the library's consumers.",
      followUp: "Does it export hidden packages too?",
      reply:
        "No. The original module still controls which packages it exports.",
    },
    {
      id: "modules-4",
      section: "Java modules & boundaries",
      title: "What happens to an ordinary JAR on the module path?",
      answer:
        "A JAR without a module descriptor can become an automatic module. Its name can come from a manifest entry or be derived from the filename.",
      followUp: "Why is the filename risky?",
      reply:
        "Renaming the JAR can change the derived name and break modules that require it.",
    },
    {
      id: "modules-5",
      section: "Java modules & boundaries",
      title:
        "Can the app support new payment providers without importing each one?",
      answer:
        "Define a service interface. A consumer module declares uses for it, and provider modules declare provides with their implementations. ServiceLoader can discover them.",
      followUp:
        "Do provider implementation packages have to be exported to the caller?",
      reply:
        "No. The caller can use the exported service contract and obtain implementations through service loading.",
      scenario: true,
    },
  ],
  check: [
    "The caller requires billing and the class is public, but its package is hidden. Which provider change enables ordinary imports?",
    2,
    [
      "Add a second import in the caller",
      "Imports name a type but cannot grant access.",
    ],
    [
      "Open the package only for reflection",
      "Deep reflection and ordinary source access use different rules.",
    ],
    [
      "Export the package to the caller",
      "The public type is now in a visible package.",
    ],
  ],
  body: `You split a billing project into two parts. The application should use a price calculator, while only the billing code should know how discounts are stored. The calculator and the storage class are both public. Can Java enforce that boundary between projects?

## Put packages inside a module

A package groups related types. A Java module groups packages and describes what other modules may use. Since Java 9 a named module can declare its rules in \`module-info.java\`. Start with the caller. It must be able to **read** the module it depends on. Then check the provider. It must **export** the package containing the public type.

~~~unpack
module shop.app { requires shop.billing; }
module|Declaration|Begin the module descriptor. This is a separate source file.
shop.app|Module name|This is the caller that wants to calculate a bill.
requires shop.billing;|Dependency|Make the billing module readable to this caller. Its private packages remain hidden.
~~~

## Trace a call through both gates

~~~sequence
Caller|requires|The app declares a dependency on shop.billing. Java can resolve it from the module path.
Provider|exports|Billing exposes shop.api. It leaves shop.internal out of its public contract.
Class|public|App code can call a public method on a public class in the exported package. Ordinary access rules still apply.
~~~

> Caller ki file mein \`requires\` dekho. Phir library ki file mein \`exports\` dekho. Class ke aage \`public\` likha hua hai, phir bhi in dono mein se koi rule missing ho sakta hai.

Deep reflection is a separate decision. A framework reading a private field can need \`opens shop.model to some.framework;\`. Opening that package for reflection does not make its types available to ordinary imports.

## Inspect the modules on your own JDK

~~~java
import java.sql.Connection;

public class ModuleWindow {
    public static void main(String[] args) throws Exception {
        Module base = String.class.getModule();
        Module sql = Connection.class.getModule();
        Module here = ModuleWindow.class.getModule();
        System.out.println(base.getName());
        System.out.println(sql.getName());
        System.out.println("Named application " + here.isNamed());
        System.out.println("Public API " + base.isExported("java.lang", here));
        System.out.println("Deep reflection " + base.isOpen("java.lang", here));
    }
}
~~~

~~~output
java.base
java.sql
Named application false
Public API true
Deep reflection false
~~~

Run this normally, with no extra JVM access flags. The downloaded class is outside a named module, so it belongs to an **unnamed module**. You can freely use the public String API while private String internals remain protected. The JDBC interface lives in a different JDK module.

## Build the two modules and break one rule

Create the following four files in a new directory. Each comment gives a relative path. The first level under \`src\` matches each module name.

~~~java-files
// src/shop.billing/module-info.java
module shop.billing { exports shop.api; }

// src/shop.billing/shop/api/Price.java
package shop.api;
public class Price {
    public static int total() { return 90; }
}

// src/shop.app/module-info.java
module shop.app { requires shop.billing; }

// src/shop.app/shop/app/Main.java
package shop.app;
import shop.api.Price;
public class Main {
    public static void main(String[] args) {
        System.out.println(Price.total());
    }
}
~~~

~~~bash
javac -d out --module-source-path src -m shop.billing,shop.app
java --module-path out -m shop.app/shop.app.Main
~~~

The result is 90. Remove \`exports shop.api;\` and compile again. The message **package shop.api is not visible** tells you to inspect the provider. Restore the export. Remove the caller's \`requires\` instead and the diagnostic explains that the caller does not read the provider. Restore both before running again so an old class file cannot hide a compilation error.`,
};
