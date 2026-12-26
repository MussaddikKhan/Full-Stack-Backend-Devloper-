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
  body: `The library sends the same packaged Java application, a JAR file, to two branches. One lends books for 14 days. The campus lends them for 21. Both applications start successfully. A student borrows a book on 1 June and the receipt says 15 June. She expected 22 June. Was the wrong software deployed?

## Reconstruct the date before opening the configuration files

Use a simple rule for this story. Add the loan period to the borrowing date. Ignore holidays.

| Input date | Loan period | Result |
| --- | --- | --- |
| 1 June | 14 days | 15 June |
| 1 June | 21 days | 22 June |

The calculation looks plausible in both branches. Ask what value the campus application actually used. A JAR contains compiled code and may include default settings. The machine that starts it can supply different settings. Two processes can therefore run exactly the same code and reach different answers.

Now change the campus rule. All books must be back by the end of term, even if that gives a student only three days. No single replacement for 14 works for every starting date. We may need a different policy that also knows the term calendar.

## Decide what should vary

If the calculation stays identical and only the duration changes, a single configuration property is usually enough. If the campus uses a different implementation, a profile can decide which bean definition to register.

~~~unpack
@Profile("campus")
@|Annotation marker|Java stores metadata that Spring can inspect during registration.
Profile|Spring annotation|Activate the annotated component or factory method only when its profile condition matches.
"campus"|Profile name|This name needs to be active when the context processes the definition.
~~~

## What activating a profile actually changes

A profile is a name given to a set of conditions for this application. If a particular configuration method carries \`@Profile("campus")\`, Spring checks whether campus is active while deciding what it can register. With that profile inactive the method may still be present in the compiled class. Its bean is absent.

Suppose the same running API serves both branches. Can we activate campus just for one student's request? Profiles describe the application context. A process-wide switch would affect other callers. In this case, resolve the branch from a trusted membership record and choose the policy for that particular loan.

## Compare two startups

~~~sequence
First run|No campus|A factory for a 21-day Limit requires the campus profile. With no active campus profile, Spring skips that factory.
Second run|campus|The administrator supplies spring.profiles.active=campus before the next startup.
Lookup|21 days|Now the campus factory is eligible and Spring returns the 21-day limit.
~~~

An inactive campus profile does not automatically give you a fourteen-day Limit. It simply removes this factory from consideration. A constructor that requires a Limit still needs someone to supply one. The previous lesson's conditional default is a useful fallback when you intentionally support that case.

## Identify the winning setting

~~~bash
java -jar library-api-1.0.0.jar --spring.profiles.active=campus --server.port=9091
~~~

For a packaged app using standard Boot configuration, a command-line value normally overrides an OS environment variable, which normally overrides packaged configuration data. Profile-specific settings within a location can override its base values. External locations and test overrides also matter. Do not memorize a short list as the whole precedence algorithm.

A file named \`application-campus.properties\` can hold campus values. Activate the profile from outside that profile-specific document. The file name alone does not teach the application to calculate a date. A component still has to read and use the setting.

> Same JAR ka matlab same settings nahi hota. Pehle active profile dekho, phir pata karo final value kis source se aayi.

## The case of the port that would not move

A developer edits the packaged \`application.properties\` to set \`server.port=8000\`. The campus file says 8100. The machine supplies \`SERVER_PORT=9000\`. With the launch command above, the process listens on **9091**.

Remove only the command-line port and restart. It now listens on **9000**. Remove that environment variable too. With campus still active and both files in the same packaged location, the answer becomes **8100**. Start without campus and you get **8000**. We changed one input each time so we could explain each result.

Use that same reasoning for the date on the student's receipt. Check the branch, active profile and effective loan period in the process that actually served the request. A correct value in your editor proves very little about a running server.

## Repair an environment-only failure

A sandbox runs with both demo and campus active. Both supply a catalog. Inspect the active profiles and candidate names. If those choices must be mutually exclusive, enforce that rule or use one validated mode property. Avoid silently picking a primary when the real error is contradictory configuration. Report only safe settings in logs and keep secrets out of source files.`,
};
