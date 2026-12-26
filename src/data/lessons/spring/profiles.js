export default {
  id: "profiles",
  topic: "spring",
  group: "Spring Boot",
  name: "Profiles & property sources",
  title: "Why did the same JAR choose a different lending policy?",
  lab: "BootTest#profile",
  drills: [
    {
      id: "profiles-1",
      section: "Profiles & property sources",
      title: "Can multiple Spring profiles be active together?",
      answer:
        "Yes. Definitions matching different active profiles can coexist. This can be useful for independent choices such as region and diagnostics.",
      followUp: "What could go wrong?",
      reply:
        "Two profiles can register competing implementations for a single required dependency.",
    },
    {
      id: "profiles-2",
      section: "Profiles & property sources",
      title: "Why did editing application.properties fail to change the port?",
      answer:
        "A higher-priority property source such as a command-line argument may still provide the port. Also check whether you edited the file actually used by the running process.",
      followUp: "What should I compare between deployments?",
      reply:
        "Compare artifact revision, active profiles, external configuration locations and safe effective values.",
      scenario: true,
    },
    {
      id: "profiles-3",
      section: "Profiles & property sources",
      title:
        "Does changing an environment variable rebuild existing singletons?",
      answer:
        "Ordinary startup configuration is resolved during context creation. An already constructed object does not automatically rebind after an external edit.",
      followUp: "How would you change it safely?",
      reply:
        "Use a controlled restart or a deliberate refresh mechanism with validation and a rollback plan.",
    },
  ],
  related: ["configorder"],
  check: [
    "Which requirement most directly suggests a profile-controlled bean?",
    2,
    ["Changing 14 to 15 in the same formula", "A numeric property is simpler."],
    [
      "Storing a database password in Git",
      "Keep secrets in an approved external source.",
    ],
    [
      "Selecting a campus-specific catalog implementation",
      "Registration can vary by environment.",
    ],
  ],
  body: `The campus library lends for 21 days. A public branch lends for 14. Both run the same application. You want to change behavior without rebuilding the JAR. First decide whether a setting changes a number or changes which component exists.

## Decide what should vary

If the calculation stays identical and only the duration changes, a single configuration property is usually enough. If the campus uses a different implementation, a profile can decide which bean definition to register.

~~~unpack
@Profile("campus")
@|Annotation marker|Java stores metadata that Spring can inspect during registration.
Profile|Spring annotation|Activate the annotated component or factory method only when its profile condition matches.
"campus"|Profile name|This name needs to be active when the context processes the definition.
~~~

## Follow the two test runs

~~~sequence
First run|No campus|The test registers the Branch configuration. No campus profile is active so the campus Limit is absent.
Second run|campus|The test supplies spring.profiles.active=campus before starting a fresh context.
Lookup|21 days|Now the campus factory is eligible and Spring returns the 21-day limit.
~~~

The first test does not ask for a missing Limit by type. It verifies absence. In a real application a service that requires a Limit would fail at startup unless another configuration provides one. The previous lesson's conditional default is a useful fallback when you intentionally support that case.

## Identify the winning setting

~~~bash
java -jar library-api-1.0.0.jar --spring.profiles.active=campus --server.port=9091
~~~

For a packaged app using standard Boot configuration, a command-line value normally overrides an OS environment variable, which normally overrides packaged configuration data. Profile-specific settings within a location can override its base values. External locations and test overrides also matter. Do not memorize a short list as the whole precedence algorithm.

A file named \`application-campus.properties\` can hold campus values. Activate the profile from outside that profile-specific document. The profile example is in the test suite, so passing the flag to the loan API does not itself add a new loan rule.

> Same JAR ka matlab same settings nahi hota. Pehle active profile dekho, phir pata karo final value kis source se aayi.

## Repair an environment-only failure

A sandbox runs with both demo and campus active. Both supply a catalog. Inspect the active profiles and candidate names. If those choices must be mutually exclusive, enforce that rule or use one validated mode property. Avoid silently picking a primary when the real error is contradictory configuration. Report only safe settings in logs and keep secrets out of source files.`,
};
