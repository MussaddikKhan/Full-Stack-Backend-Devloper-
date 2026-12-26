export default {
  id: "boot-start",
  topic: "spring",
  group: "Spring Boot",
  name: "Boot startup & starters",
  title: "What actually happens between main() and the first request?",
  lab: "BootTest#backOff",
  drills: [
    {
      id: "boot-start-1",
      section: "Boot startup & starters",
      title: "Does Spring Boot replace Spring Framework?",
      answer:
        "Boot starts and configures a Spring application. Dependency injection, lifecycle processing and the MVC framework still do their own jobs.",
      followUp: "Could I run a Spring app without Boot?",
      reply:
        "Yes. Supply the context, configuration and server integration yourself where needed.",
    },
    {
      id: "boot-start-2",
      section: "Boot startup & starters",
      title: "Why is the embedded server missing after a dependency change?",
      answer:
        "Inspect the resolved runtime classpath and application type. An excluded servlet container or non-web setting can prevent the expected server from starting.",
      followUp: "What distinguishes this from a port conflict?",
      reply:
        "A port conflict means a server actually tried to bind. Look for a bind failure and the selected port.",
      scenario: true,
    },
    {
      id: "boot-start-3",
      section: "Boot startup & starters",
      title: "How do class conditions and bean conditions differ?",
      answer:
        "A class condition checks whether a library type is available. A bean condition checks whether a matching definition is present in the container.",
      followUp: "Why combine them?",
      reply:
        "Provide a default only when the library is installed and the application has not supplied its own component.",
    },
    {
      id: "boot-start-4",
      section: "Boot startup & starters",
      title:
        "Can two applications using the same starter end up with different lending limits?",
      answer:
        "Yes. The first can accept the fourteen-day default. The second can supply its own seven-day Limit before Boot considers that default.",
      followUp: "What additional assertion matters?",
      reply:
        "Check that the second context contains exactly one Limit so an accidental duplicate cannot hide behind a primary choice.",
    },
  ],
  related: ["boot"],
  check: [
    "The application registers a seven-day limit first. What does the conditional default do?",
    1,
    [
      "Replaces it with fourteen",
      "The condition checks for an existing definition.",
    ],
    ["Skips registration", "The user-supplied Limit already matches."],
    [
      "Creates both limits",
      "Once a Limit exists the default condition is no longer satisfied.",
    ],
  ],
  body: `You already know how a Desk gets a Catalog. Now type \`/copies/42\` into a browser. Who listens on the port? Who reads the address? Who turns a Java object into JSON? The Desk we wrote knows how to do none of these things. Let's work out what Spring Boot adds.

## Imagine shipping the desk to a second laptop

The program worked on your laptop. Your friend copies only the Desk class onto hers. Can her phone call it? A Java method is just something another piece of Java code can call. An HTTP request needs a program waiting for network traffic, a rule connecting the address to a method, and a way to write the response.

In a typical servlet application, an embedded server such as Tomcat listens for requests. Spring MVC chooses a controller method. A message converter can use Jackson to write the result as JSON. Spring manages the objects that need each other. **Boot** starts the application and supplies common setup when the necessary pieces are available.

The phone still gets a missing-route response if nobody wrote the method that handles \`/copies/42\`. Boot has no way of knowing what “copy 42” means in your business.

## First, the build chooses libraries

Maven reads \`pom.xml\`, the project’s list of build instructions and dependencies. The Spring Boot parent helps select compatible library versions. The web starter brings a set of dependencies including Spring MVC, JSON support and the default embedded Tomcat server. Maven downloads the libraries before your application starts. A starter is a dependency choice. It has no knowledge of your particular requests.

~~~sequence
Build|Classpath|Maven resolves the web libraries. The JVM can now load those classes.
Startup|Context|Boot prepares configuration and registers beans, including conditional defaults for the detected application type.
Request|Controller|The running server receives a request. MVC finds a handler and invokes it with the converted input.
~~~

## What happens inside main()?

~~~java
@SpringBootApplication
public class LibraryApplication {
    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}
~~~

The application annotation combines three ideas. \`@SpringBootConfiguration\` marks the main configuration, \`@ComponentScan\` finds local components and \`@EnableAutoConfiguration\` considers Boot defaults. \`run()\` prepares the environment, creates the appropriate application context and refreshes it. A servlet application normally starts an embedded server as part of this process.

Boot calls registered runners before publishing its application-ready event. In our project an \`ApplicationRunner\` adds copy 42. Seeing a port in the log is weaker evidence than proving initialization completed and the application is ready to serve traffic.

## Read SpringApplication.run() one piece at a time

~~~unpack
SpringApplication.run(LibraryApplication.class, args);
SpringApplication|Boot class|The launcher that prepares a Spring application.
run|Static method|Begin startup and return the application context if startup succeeds.
LibraryApplication.class, args|Inputs|Use this class as a starting source of configuration and pass along the command-line arguments.
~~~

The expression \`LibraryApplication.class\` supplies information about the class. You have seen the same idea in \`context.getBean(Desk.class)\`. In the lookup it named the type you wanted. Here it identifies where application configuration starts.

You can keep the result of \`run()\` in a variable and ask the context for a bean. Most application code never needs to do that. Once the controller is registered, Spring passes in its service and the server can wait for customers.

## Which default wins?

Suppose a reusable library supplies a fourteen-day lending limit. A campus overrides it with seven days.

~~~java
@Bean
@ConditionalOnMissingBean(Limit.class)
Limit defaultLimit() {
    return new Limit(14);
}
~~~

Read \`@ConditionalOnMissingBean(Limit.class)\` as “offer this default only if the application has no bean of type Limit”. The first campus supplies nothing. It gets fourteen days. The second campus registers its seven-day Limit first. When Boot considers the default, its condition fails. Both applications end up with exactly one Limit. Developers call this behavior **backing off**.

> Starter se library aati hai. Us library ka object banana hai ya nahi, ye startup par conditions dekh kar decide hota hai.

## What “automatic” actually means

Picture a shared library offering a default lending policy. It can ask two different questions at startup.

1. **Is the required type available?** A class condition can check whether the lending library is on the classpath. The classpath is where Java looks for compiled classes and resources.
2. **Did this application supply its own policy?** A bean condition examines what the container already knows how to create.

Removing the library can make the first answer “no”. Keeping the library and adding a campus policy changes the second answer. In both cases the default may be absent, for very different reasons. That is why a list of Maven dependencies alone cannot explain every bean in a running application.

## Debug a service that did not start

If Maven cannot resolve a dependency, changing a controller annotation will not help. If the app runs but port binding fails, inspect the port and active profile. For an unexpected default, start the lab with \`mvn spring-boot:run -Dspring-boot.run.arguments=--debug\` and inspect the conditions evaluation report. Find the configuration class and read which condition matched or failed.

For a reusable Boot 3 starter, register an auto-configuration candidate in \`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\`. That file names candidate classes. Conditions still decide which of their definitions belong in this particular application.`,
};
