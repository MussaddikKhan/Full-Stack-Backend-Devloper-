export default {
  lab: "CoreTest#wiredBySpring",
  group: "Spring Core",
  topic: "spring",
  id: "container",
  name: "Beans & dependency injection",
  title: "Who creates a Spring object?",
  related: ["delivery-policy"],
  drills: [
    {
      id: "container-1",
      section: "Beans & dependency injection",
      title: "Is inversion of control limited to constructor injection?",
      answer:
        "No. It describes handing control of creation or execution to a framework. Injection is one application. A framework calling my request handler is another.",
      followUp: "What stays in application code?",
      reply:
        "The library’s business rules. The container should not decide who may borrow a book.",
    },
    {
      id: "container-2",
      section: "Beans & dependency injection",
      scenario: true,
      title:
        "Why does a prototype bean injected into a singleton seem to be reused?",
      answer:
        "Dependencies of the singleton are normally resolved when it is constructed. A prototype supplied at that moment remains referenced by that singleton.",
      followUp: "How can you request a fresh instance each time?",
      reply:
        "Inject an ObjectProvider for the prototype and call provider.getObject() at the point of use, or redesign the state as method-local data.",
    },
    {
      id: "container-3",
      section: "Beans & dependency injection",
      title: "What is a starter compared with auto-configuration?",
      answer:
        "A starter brings a compatible set of libraries into the build. Auto-configuration registers beans when its conditions match at runtime.",
      followUp: "Why might adding a starter change behavior?",
      reply:
        "New classes on the classpath can satisfy previously unmatched conditions. Inspect the conditions report and custom overrides.",
    },
  ],
  body: `In the last chapter you built a Desk with \`new Desk(id -> "Dune")\`. Keep the Desk record, the Catalog interface and the expected label **7 — Dune**. Change just one decision. Who calls the constructor?

## Give Spring two instructions

~~~java
@Configuration(proxyBeanMethods = false)
static class DeskConfig {
    @Bean Catalog catalog() { return id -> "Dune"; }
    @Bean Desk desk(Catalog catalog) { return new Desk(catalog); }
}
~~~

Here DeskConfig is a nested class inside another class named CoreTest. The word \`static\` lets Spring create it without first creating an instance of the test. The annotation \`@Configuration\` tells Spring to read this class for setup instructions. Each \`@Bean\` method describes one object the container should create and look after. That managed object is a **bean**.

Read the second method from the middle out. The parameter says “give me a Catalog”. The return type says “I can build a Desk”. Spring sees the first method can supply the Catalog. No line in Desk needs to know about Spring.

~~~sequence
Start the context|DeskConfig|The ApplicationContext is the container. It reads the configuration and learns how to obtain both objects.
Resolve the input|Catalog|Before it can call desk(Catalog), it needs the argument. The catalog() factory supplies the lambda. No book has been looked up yet.
Build and use|Desk|Spring passes the lambda to the factory method. Later desk.label(7) runs the lookup and formats the result.
~~~

## How can a bean exist without an annotation on its class?

Imagine a teammate sends you a compiled jar containing a label printer. You cannot edit the printer class. You can still construct a printer in a method annotated with \`@Bean\` and return it. Spring keeps the reference. Another method can ask for it through a parameter. The printer knows nothing about Spring.

Now put these two objects side by side. Both have the same Java type.

| How the desk was obtained | Who connected its catalog? | Who knows when the application closes? |
| --- | --- | --- |
| \`new Desk(myCatalog)\` in a local method | That method | The caller must handle any cleanup |
| \`context.getBean(Desk.class)\` in this example | Spring called our factory and supplied its argument | The container can run registered cleanup callbacks |

Look again at the factory. It contains \`new Desk(catalog)\` too. The word \`new\` cannot tell you which row you are in. What matters is who receives the object and takes responsibility for managing it.

## Prove which object was injected

~~~java
try (var context = new AnnotationConfigApplicationContext(DeskConfig.class)) {
    Desk desk = context.getBean(Desk.class);
    assertEquals("7 — Dune", desk.label(7));
    assertSame(context.getBean(Catalog.class), desk.catalog());
    assertSame(desk, context.getBean(Desk.class));
}
~~~

Read \`assertEquals()\` as “do these values agree?” and \`assertSame()\` as “do these two references point to one object?” The first assertion checks the label. It could pass even if Desk privately built a different catalog that also returned Dune. The second compares references. \`desk.catalog()\` is the accessor generated by the record. We check whether it returns the **very same object** stored by the container. The last assertion asks for Desk twice. Here both lookups return the same instance because the default scope is singleton.

The application normally lets Spring supply constructor arguments automatically. Explicit lookup through \`context.getBean(Desk.class)\` makes the wiring visible in this small test. Closing the context at the end of the block gives Spring a chance to clean up its objects.

## How many desks are there?

The default name of a bean made with \`@Bean\` is its method name. Suppose we also register \`eveningDesk(Catalog catalog)\` and return a newly constructed Desk. The container now knows two recipes called \`desk\` and \`eveningDesk\`. Ask twice for the evening desk and you get its one shared instance. Ask for the other name and you get the other instance.

Here is the subtle bit. Both desks can share the same catalog. Count the objects on paper and you get **two desks, one catalog**. If you now ask only for a Desk by type, Spring has a choice to make. We will resolve that ambiguity two chapters from here.

## Break the wiring without breaking the label

Change only the second method to \`@Bean Desk desk() { return new Desk(catalog()); }\`. Why might the first assertion pass while the second fails? With \`proxyBeanMethods = false\`, the call to \`catalog()\` inside that method is an ordinary Java call. It can return a different object. A JVM can reuse a non-capturing lambda, so use a fresh object to make the difference repeatable.

~~~java
@Bean Catalog catalog() {
    return new Catalog() {
        public String title(long id) { return "Dune"; }
    };
}
~~~

Now each direct call builds a distinct Catalog. The label still reads 7 — Dune. The desk now holds its own new catalog, so the second check fails. Restore the parameter and Spring supplies the registered catalog again. With the default full configuration mode, Spring can intercept calls between eligible bean methods. A parameter makes the dependency clear in either mode.

> Output same hone se ye prove nahi hota ki dono jagah wahi object use hua. Isliye test mein label aur reference alag check kiye hain.

## When the second student gets the first student’s book

An ordinary Spring singleton gives you one instance for a bean definition in that application context. Two requests can enter the same instance at the same time. Suppose we add a field called \`currentBookId\` to a shared Desk service so that a helper can read it later.

| Time | Request A | Request B | Shared field |
| --- | --- | --- | --- |
| 1 | Stores 7 | | 7 |
| 2 | Pauses | Stores 12 | 12 |
| 3 | Reads the field to print a label | | 12 |

A gets a label for 12. The catalog was correct. The service asked it the wrong question. Pass the ID as an argument as we did in \`label(long id)\`. Each call keeps its own ID. You still need to ensure that any state inside the shared catalog is safe for concurrent use.

The record we used above has no field for the current request. Keep it that way. The next chapter shows what happens when the class compiles but Spring cannot find the recipe for one of its inputs.`,
};
