export default {
  id: "settings",
  topic: "spring",
  group: "Spring Boot",
  name: "Configuration binding & validation",
  title: "Can we reject a broken setting before the first loan?",
  lab: "BootTest#invalidDuration",
  drills: [
    {
      id: "settings-1",
      section: "Configuration binding & validation",
      title: "When is @Value still useful?",
      answer:
        "A single simple setting can fit a constructor parameter. A group with conversion, validation and related rules is easier to understand as a typed settings object.",
      followUp: "Should I scatter one property across many classes?",
      reply:
        "Prefer one owner for defaults and validation so consumers agree on the rule.",
    },
    {
      id: "settings-2",
      section: "Configuration binding & validation",
      title: "Why did a negative timeout reach production?",
      answer:
        "Type conversion can succeed for an invalid value. Check whether validation is enabled, the validator is present and a positive constraint actually exists.",
      followUp: "How can deployment catch it?",
      reply:
        "Start a small context with the bad configuration and assert failure for that setting.",
      scenario: true,
    },
    {
      id: "settings-3",
      section: "Configuration binding & validation",
      title: "Can I rely on record immutability for nested settings?",
      answer:
        "Record references are final, but a mutable list stored inside can still be edited. Copy collections if other code must not change them.",
      followUp: "What makes records useful here?",
      reply:
        "The required values are visible together and ordinary consumers cannot reassign their components.",
    },
  ],
  related: ["config"],
  check: [
    "Binding zero to int succeeds. Why does the context still fail?",
    0,
    [
      "The configured minimum is one",
      "Validation applies after successful conversion.",
    ],
    ["Zero is not an integer", "It is a valid integer."],
    ["The database rejected the loan", "No loan was attempted."],
  ],
  body: `A deployment accepts \`library.loan-days=0\`. Every student who borrows a book is immediately overdue. The value is a valid integer. It is also a broken business rule. Catch it as the application starts.

## Bind related settings into one object

~~~java
@Validated
@ConfigurationProperties("library")
record Settings(@Min(1) int loanDays) {}
~~~

The prefix chooses the library settings. Boot's relaxed binding maps \`loan-days\` to \`loanDays\`. The constructor receives an integer. \`@Validated\` asks for validation, and \`@Min(1)\` says that zero is too small. The project includes the validation starter. Register the record through \`@EnableConfigurationProperties(Settings.class)\` or configuration properties scanning.

~~~sequence
Input|loan-days=0|The text reaches the property binder. Converting zero to an integer succeeds.
Validation|Minimum 1|Validation examines the numeric value. Zero violates the lower bound.
Startup|Rejected|The settings bean cannot be created. The small context test checks that the cause mentions loanDays.
~~~

## Predict three different inputs

| Value | First stage affected | What to inspect |
| --- | --- | --- |
| 7 | Valid settings | The resulting accessor returns 7 |
| seven | Type conversion | Property name, target type and raw format |
| 0 | Bean validation | The rule and the rejected value |

Try replacing 0 with seven in the failing test. The error has moved earlier. Searching only for a validation message may now miss the real cause. If the difference between missing and zero matters, use a nullable Integer with \`@NotNull\` and \`@Min(1)\` so the contract is explicit.

## Apply the same rule to durations

A setting called timeout with value 30 could mean milliseconds or seconds. Use a \`Duration\` property and values such as \`250ms\` or \`3s\`. Bind related properties together so you can check relationships, for example a network timeout that must fit inside an overall request deadline.

> Value ka type sahi hona pehla check hai. Business ke liye woh value sahi hai ya nahi, ye doosra check hai.

## Explain the failed startup in the lab

The second context is supposed to fail. The test succeeds because it asserts that failure. Look at the exact property in the cause chain before changing code. A settings object can be tested without waking up the database or starting Tomcat. If the same validation fails in a controller, the event is a client request and the appropriate response may be HTTP 400 instead.`,
};
