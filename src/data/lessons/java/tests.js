export default {
  topic: "java",
  id: "tests",
  name: "Regression tests",
  title: "Turn one production bug into a test",
  related: [],
  drills: [
    {
      id: "testng-data",
      section: "Regression tests",
      title: "How do JUnit Jupiter and TestNG run data-driven tests?",
      answer:
        "Jupiter supports parameterized tests with argument sources. TestNG supports data providers. Both can run the same test against many inputs.",
      followUp: "Which would you pick on an existing service?",
      reply:
        "Use the existing build and reporting integration unless a required capability is missing.",
    },
    {
      id: "tests-1",
      section: "Regression tests",
      title: "Why does a test pass alone but fail in the suite?",
      answer:
        "Check mutable static state, leaked threads, shared files and order dependencies. Run the suspected pair in reversed order.",
      followUp: "How do I fix shared state?",
      reply:
        "Construct a fresh fixture per test and clean up owned resources even after a failure.",
      scenario: true,
    },
    {
      id: "tests-2",
      section: "Regression tests",
      title: "Why explicitly throw AssertionError here?",
      answer:
        "A Java assert statement can be disabled unless the JVM starts with -ea. The explicit throw always executes on failure.",
      followUp: "Does JUnit assertEquals() need -ea?",
      reply: "No. JUnit checks are ordinary library calls.",
    },
    {
      id: "tests-3",
      section: "Regression tests",
      title: "How do I test a timeout without waiting ten seconds?",
      answer:
        "Separate time measurement from work. Inject a clock or a controllable future and trigger the timeout path deterministically.",
      followUp: "What needs a real timing test?",
      reply:
        "Integration with the actual HTTP client, cancellation and connection cleanup.",
      scenario: true,
    },
    {
      id: "tests-4",
      section: "Regression tests",
      title: "When should I use a mock instead of a fake?",
      answer:
        "A mock helps verify an important interaction such as never charging on invalid input. A fake supplies a small working implementation with controlled state.",
      followUp: "What should I avoid verifying?",
      reply:
        "Internal call order that can change without affecting the promised outcome.",
    },
  ],
  check: [
    "Which case catches a mistaken amount >= balance rejection?",
    2,
    ["One below the balance", "Both conditions allow it."],
    ["One above the balance", "Both conditions reject it."],
    ["Exactly the balance", "Only the wrong condition rejects equality."],
  ],
  body: `A customer paid the exact balance and was wrongly declined. Fixing the comparison is easy. Protecting it against the next refactor requires a small example that would fail on the old code.

## Write down the promise before the fix

A customer with ₹500 tries to pay exactly ₹500. Support says “declined”. Run the smallest version of the calculation, without a checkout screen or a bank. If the rule allows the last rupee to be spent, the result must be zero.

~~~unpack
check(debit(500, 500), 0);
check|Test helper|A method we write in this program. It reports a problem if the actual result differs from the expected result.
debit(500, 500)|Action|Java evaluates this inner call first. Give it a balance of 500 and a charge of 500.
0|Expected result|The answer worked out independently, before running the program. Paying the exact balance should leave nothing.
~~~

After fixing the comparison, deliberately change it back once. If this test still passes, it never protected the bug. Add a ₹501 case as well. A fix that accepts every payment would pass the exact-balance test and still allow an overdraft.

## Separate setup, action and observation

Arrange a known balance and a charge. Act by calling the business method once. Assert the exact outcome that the user depends on. Keep the function free of clocks, databases and random identifiers so the test can run from a terminal in seconds.

## Run a standalone test

~~~java
public class BoundaryTest {
    static int debit(int balance, int amount) {
        if (amount <= 0 || amount > balance)
            throw new IllegalArgumentException("Declined");
        return balance - amount;
    }
    static void check(int actual, int expected) {
        if (actual != expected) {
            throw new AssertionError("Expected " + expected + " but got " + actual);
        }
    }

    public static void main(String[] args) throws Exception {
        check(debit(500, 499), 1);
        check(debit(500, 500), 0);
        try {
            debit(500, 501);
            throw new AssertionError("Expected decline");
        } catch (IllegalArgumentException expected) {
            System.out.println(expected.getMessage());
        }
        System.out.println("3 checks passed");
    }
}
~~~

~~~output
Declined
3 checks passed
~~~

The word “Declined” is the **expected** result of test three. The first two checks return quietly because 1 and 0 match their expected values.

A charge of 501 should throw. If it does, control goes straight to \`catch\` and we print the decline message. Suppose someone removes the upper limit tomorrow. The debit would return normally. Java would then run the next line and throw \`AssertionError("Expected decline")\`. The catch handles only IllegalArgumentException, so it cannot hide that test failure.

Run that change once, then restore the validation. Seeing the test fail for the exact bug it should catch tells you that the test is doing real work.

> Test tab useful hai jab purane galat code par fail ho aur fix ke baad pass ho. Ek baar jaan-boojh kar galat comparison laga ke verify karo.

## Translate the test to JUnit 5

In a project with JUnit Jupiter, a test method annotated \`@Test\` can use \`assertEquals(0, debit(500, 500))\` and \`assertThrows(IllegalArgumentException.class, () -> debit(500, 501))\`. A parameterized test can cover many input combinations without copying setup.

\`@BeforeEach\` prepares fresh state before each test. \`@AfterEach\` releases resources. A fake payment gateway can return a chosen success or failure. An integration test is still necessary to verify the real transaction boundary and data constraints.`,
};
