export default {
  id: "registration",
  topic: "spring",
  group: "Spring Core",
  name: "Scanning & registration",
  title: "Why is my service missing even though the class exists?",
  lab: "CoreTest#explicitRegistration",
  drills: [
    {
      id: "registration-1",
      section: "Scanning & registration",
      title: "How does ApplicationContext relate to BeanFactory?",
      answer:
        "BeanFactory provides basic bean lookup and creation services. ApplicationContext builds on it with facilities such as events, resources and integration with lifecycle processing.",
      followUp: "Which do I normally use in Boot?",
      reply:
        "Boot creates an application context. Most business classes need neither API because their dependencies are supplied directly.",
    },
    {
      id: "registration-2",
      section: "Scanning & registration",
      title: "Why did adding @Service to an interface fail to provide a bean?",
      answer:
        "The container still needs an implementation it can instantiate or a factory that creates one. A plain interface supplies neither.",
      followUp: "Why do Spring Data repository interfaces work?",
      reply:
        "Repository infrastructure discovers eligible interfaces and builds implementations through proxies.",
      scenario: true,
    },
    {
      id: "registration-3",
      section: "Scanning & registration",
      title: "When would I choose @Import over scanning a larger package?",
      answer:
        "Use an explicit import to include a particular configuration or component without picking up unrelated implementations from nearby packages.",
      followUp: "Does it make the imported class a singleton globally?",
      reply:
        "It registers definitions in the importing context. Scope still governs the instances.",
    },
  ],
  related: ["missing", "cycle"],
  check: [
    "Desk is registered and no Catalog exists. Where does this example fail?",
    0,
    ["During refresh()", "The eager Desk cannot be built."],
    ["At compile time", "The types are valid Java."],
    [
      "Only when a customer asks for a title",
      "Constructor dependencies are resolved earlier here.",
    ],
  ],
  body: `Your editor can jump from Desk to Catalog. Java compiles the desk and its catalog interface. Spring still says it cannot create Desk. How can a class be right there and still be “missing”? Follow what Java found, then what Spring was asked to supply.

## Separate a class, a recipe and an instance

Imagine a menu with a recipe behind each dish. A Java class describes a type. A bean definition describes how this particular container should obtain an object of that type, including its name and scope. The bean is the object you ultimately receive. A library can contain thousands of classes and register just a few definitions.

~~~sequence
Register|Catalog|A supplier describes how to create a title lookup. A supplier can build an object without scanning any package.
Register|Desk|Register the class. Spring sees that its constructor needs one Catalog.
Refresh|Ready desk|Spring creates the shared objects it needs immediately, including the desk and its catalog.
~~~

## Read a startup error from the inside out

Suppose the class that accepts a checkout request needs a Desk, and the Desk constructor needs a Catalog. The application starts with the first component and keeps following its requirements. We can shorten a typical failure to three lines.

~~~text
UnsatisfiedDependencyException  LoanController needs Desk
  UnsatisfiedDependencyException  Desk needs Catalog
    NoSuchBeanDefinitionException  No qualifying bean of type Catalog
~~~

The first line tells you **which feature could not start**. The last line explains the missing input. Adding another controller would simply create another consumer. Find the place where a catalog should be registered. If Catalog is an interface, which concrete class or factory method promises to supply it?

Now change just the last line. Suppose it says \`NoUniqueBeanDefinitionException\` and lists \`local\` and \`archive\`. Adding another implementation would make this worse. Two startup screens with the same first line demand opposite actions.

## Build the smallest context

~~~java
try (var context = new AnnotationConfigApplicationContext()) {
    context.registerBean(Catalog.class, () -> id -> "Dune");
    context.register(Desk.class);
    context.refresh();
    Desk desk = context.getBean(Desk.class);
    System.out.println(desk.label(7));
}
~~~

## How to read two arrows on one line

~~~unpack
context.registerBean(Catalog.class, () -> id -> "Dune");
Catalog.class|Type|We are giving the container a recipe for a Catalog.
() ->|Outer lambda|Spring calls this supplier with no arguments when it needs to construct the catalog.
id -> "Dune"|Inner lambda|This is the actual catalog. Later a caller supplies an ID and receives a title.
~~~

An equivalent recipe could return a class implementing Catalog. Neither version needs a package scan. Manual registration and scanning are two ways of supplying the same missing information, namely **how does this container get a Catalog?**

With both registrations, \`context.refresh()\` prepares the objects and the last line prints 7 — Dune. Without the catalog registration the call to refresh fails before that print statement, because Desk requires a Catalog. Read down to the missing type in the cause chain.

## Understand discovery in Boot

Place the application class in \`dev.prepare.library\` and a service in \`dev.prepare.library.loans\`. The usual Boot component scan finds \`@Service\` there. A sibling package \`dev.prepare.payments\` is outside that default tree. Move the entry point to their common parent or deliberately import a configuration for payments.

~~~text
dev.prepare
  library
    LibraryApplication
    loans
      LendingService
  payments
    PaymentService
~~~

Think of the package containing LibraryApplication as the starting folder for the usual scan. Walk down into \`loans\` and you will see LendingService. You have to walk **up** before entering \`payments\`. The default scan will miss that branch. An import statement in a Java file only lets you spell a type by its short name. It never registers a bean.

| Annotation | What a reader should infer |
| --- | --- |
| @Component | A general component eligible for scanning |
| @Service | A component holding application behavior |
| @Repository | A persistence component eligible for configured exception translation |
| @RestController | A web component whose handler results normally become response bodies |
| @Bean | A factory method registering its return value, useful for third-party classes |

> Java ko class mil gayi, iska matlab ye nahi ki Spring ke paas uska object banane ki recipe bhi hai.

## Why moving a class can expose a second problem

Moving PaymentService under the application package lets Spring discover it. Suppose the next startup says PaymentService needs a missing BankClient. That is progress. Spring got far enough to inspect its constructor. If BankClient comes from a third-party library, declare a factory method that builds it with your settings.

For a circular dependency, write down the calls. Desk needs LoanService to be constructed. LoanService needs Desk to be constructed. Neither constructor can finish first. If both classes only need to check membership, give that rule a home in MembershipPolicy. Let both ask the policy. You can now construct the policy first, then either client.`,
};
