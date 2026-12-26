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
  body: `A student borrows a book on Monday. The receipt says it must come back on Monday. A developer typed \`library.loan-days=0\` during deployment. Java can store zero perfectly well. Who was supposed to know a zero-day loan was a mistake?

## Follow a setting from text to a business decision

A setting starts out as characters. For \`library.loan-days=14\`, Boot has to find the value, connect the name to a field, turn two characters into the number fourteen and check that the number makes sense. Only then should a service use it to calculate a due date.

Imagine three people looking at the same piece of paper. The first finds the right line. The second reads the number. The librarian checks whether the policy allows it. In Spring terms these jobs involve property lookup, binding with conversion, and validation. Asking “why did binding fail?” is much easier if you know which reader got stuck.

## Bind related settings into one object

~~~java
@Validated
@ConfigurationProperties("library")
record Settings(@Min(1) int loanDays) {}
~~~

~~~unpack
record Settings(@Min(1) int loanDays) {}
Settings|Record type|This object will carry the resolved library settings.
@Min(1)|Validation annotation|When validation runs, any number below one breaks the rule.
int loanDays|Record component|Boot must convert the chosen text into an integer before it can supply this value.
~~~

The prefix chooses the library settings. Boot's relaxed binding maps \`loan-days\` to \`loanDays\`. The constructor receives an integer. \`@Validated\` asks for validation, and \`@Min(1)\` says that zero is too small. The project includes the validation starter. Register the record through \`@EnableConfigurationProperties(Settings.class)\` or configuration properties scanning.

~~~sequence
Input|loan-days=0|The text reaches the property binder. Converting zero to an integer succeeds.
Validation|Minimum 1|Validation examines the numeric value. Zero violates the lower bound.
Startup|Rejected|The settings bean cannot be created. Look in the error for loanDays and the minimum allowed value.
~~~

## Why collect the settings in a record?

Assume both the receipt printer and the reminder service need the loan period. If each reads its own spelling of the property and applies its own fallback, one could print fourteen days while the other starts sending reminders after seven.

With one Settings object both can call \`settings.loanDays()\`. That method is the accessor Java generated for the record component. It already returns an int. Neither service needs to parse a string or know which file supplied it.

For a single unrelated value, \`@Value\` on a constructor parameter can be enough. A group such as minimum days, default days and maximum days has relationships worth checking together. Three positive numbers can still describe an impossible policy if the minimum is 14 and the maximum is 7.

## Predict three different inputs

| Value | First stage affected | What to inspect |
| --- | --- | --- |
| 7 | Valid settings | The resulting accessor returns 7 |
| seven | Type conversion | Property name, target type and raw format |
| 0 | Bean validation | The rule and the rejected value |

Replace 0 with the word seven. The error moves earlier because the binder cannot turn this word into an integer. Searching only for a validation message may now miss the real cause. If the difference between missing and zero matters, use a nullable Integer with \`@NotNull\` and \`@Min(1)\` so the contract is explicit.

## Apply the same rule to durations

A setting called timeout with value 30 could mean milliseconds or seconds. Use a \`Duration\` property and values such as \`250ms\` or \`3s\`. Bind related properties together so you can check relationships, for example a network timeout that must fit inside an overall request deadline.

> Value ka type sahi hona pehla check hai. Business ke liye woh value sahi hai ya nahi, ye doosra check hai.

## A default can hide a mistake

Suppose 14 is an approved fallback. A new installation has no loan setting, so it uses 14. Now a campus administrator intends to set 21 and writes \`library.loans-days\` with an extra s. If unused properties are ignored and the fallback is allowed, the application may still start with 14. A green startup screen is compatible with a wrong business result.

For an important setting, decide whether absence should stop startup. For settings you own, consider rejecting unknown keys under the prefix. Make a safe effective value visible to the people operating the service. Never expose a whole configuration object just to show the lending period.

## Why reject the deployment?

Compare two zeroes. A customer sends a loan request for zero copies. Reject that request and keep serving everyone else. A deployment sets every loan to zero days. Rejecting startup can prevent thousands of wrong receipts. The source of the bad value decides who can repair it. Look at the exact property in the cause chain before changing code. A settings object can be tested without waking up the database or starting Tomcat. If the same validation fails in a controller, the event is a client request and the appropriate response may be HTTP 400 instead.`,
};
