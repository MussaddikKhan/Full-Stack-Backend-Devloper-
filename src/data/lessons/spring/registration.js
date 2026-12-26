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
  body: `Your editor finds Desk, your imports compile and a plain Java test passes. Starting the app produces **UnsatisfiedDependencyException**. The class is present on disk. The next question is whether the container knows how to create the object.

## Separate a class, a recipe and an instance

Imagine a menu with a recipe behind each dish. A Java class describes a type. A bean definition describes how this particular container should obtain an object of that type, including its name and scope. The bean is the object you ultimately receive. A library can contain thousands of classes and register just a few definitions.

~~~sequence
Register|Catalog|A supplier describes how to create a title lookup. A supplier can build an object without scanning any package.
Register|Desk|Register the class. Spring sees that its constructor needs one Catalog.
Refresh|Ready desk|Spring processes the definitions and creates ordinary eager singletons. The test checks the exact object supplied to Desk.
~~~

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

The first arrow takes no input and produces a Catalog. The second takes a book ID and produces a title. \`refresh()\` prepares this context. Delete the supplier registration. The failure now happens during refresh because Desk requires a Catalog. Read down to the missing type in the cause chain.

## Understand discovery in Boot

Place the application class in \`dev.prepare.library\` and a service in \`dev.prepare.library.loans\`. The usual Boot component scan finds \`@Service\` there. A sibling package \`dev.prepare.payments\` is outside that default tree. Move the entry point to their common parent or deliberately import a configuration for payments.
| Annotation | What a reader should infer |
| --- | --- |
| @Component | A general component eligible for scanning |
| @Service | A component holding application behavior |
| @Repository | A persistence component eligible for configured exception translation |
| @RestController | A web component whose handler results normally become response bodies |
| @Bean | A factory method registering its return value, useful for third-party classes |

> Java ko class mil gayi, iska matlab ye nahi ki Spring ke paas uska object banane ki recipe bhi hai.

## Debug the dependency chain

Start with the first application component in the failure. Identify the missing constructor parameter by type. Verify registration, package boundaries, active profiles and any conditions. If both A and B are present but A needs B to be built and B needs A, a third annotation will not settle who goes first. Move the shared rule into a third dependency or let an orchestrator call both.`,
};
