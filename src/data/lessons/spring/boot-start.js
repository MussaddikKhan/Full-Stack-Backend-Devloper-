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
      title: "Why does the lab use two contexts for one rule?",
      answer:
        "Each context represents a distinct startup configuration. One verifies the default and the other verifies the override.",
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
    ["Creates both limits", "The test explicitly checks the candidate count."],
  ],
  body: `You can already create a Spring container by hand. To receive JSON over HTTP you also need a server, request routing and a way to turn bytes into Java objects. Boot helps assemble those pieces. Take the library project and trace three different moments.

## First, the build chooses libraries

Open \`pom.xml\`. The parent in the lab manages compatible dependency versions. The web starter brings a set of dependencies including Spring MVC, JSON support and the default embedded Tomcat server. Maven downloads the libraries before your application starts. A starter is a dependency choice. It has no knowledge of your particular requests.

~~~sequence
Build|Classpath|Maven resolves the web libraries. The JVM can now load those classes.
Startup|Context|Boot prepares configuration and registers beans, including conditional defaults for the detected application type.
Request|Controller|The running server receives a request. MVC finds a handler and invokes it with the converted input.
~~~

## Then main hands over control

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

## Which default wins?

Suppose a reusable library supplies a fourteen-day lending limit. A campus overrides it with seven days.

~~~java
@Bean
@ConditionalOnMissingBean(Limit.class)
Limit defaultLimit() {
    return new Limit(14);
}
~~~

Our lab uses \`ApplicationContextRunner\` to start two small contexts. The first has no user limit, so it gets fourteen. The second registers seven. Boot processes the user definition before the auto-configuration, so the default backs off. Both contexts have one limit. This test needs no server.

> Starter se library aati hai. Us library ka object banana hai ya nahi, ye startup par conditions dekh kar decide hota hai.

## Debug a service that did not start

If Maven cannot resolve a dependency, changing a controller annotation will not help. If the app runs but port binding fails, inspect the port and active profile. For an unexpected default, start the lab with \`mvn spring-boot:run -Dspring-boot.run.arguments=--debug\` and inspect the conditions evaluation report. Find the configuration class and read which condition matched or failed.

For a reusable Boot 3 starter, register an auto-configuration candidate in \`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\`. The lab passes the class directly to its small test context so you can isolate the condition.`,
};
