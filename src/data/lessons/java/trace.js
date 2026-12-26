export default {
  topic: "java",
  id: "trace",
  name: "Stack traces & breakpoints",
  title: "Find the first bad value in a stack trace",
  related: [],
  drills: [
    {
      id: "exception-retention",
      section: "Stack traces & breakpoints",
      title: "Can caught exceptions cause memory leaks?",
      answer:
        "Yes, if a long-lived error history keeps references to every exception and its causes. This can retain stack information and attached data.",
      followUp: "When is an exception collectible?",
      reply:
        "When it is no longer reachable from live roots. Leaving a catch block alone cannot guarantee that.",
    },
    {
      id: "trace-1",
      section: "Stack traces & breakpoints",
      title: "Which line should I inspect first in a long framework trace?",
      answer:
        "Locate the relevant cause, then its first application frame. Check values there and trace backwards to the boundary that produced them.",
      followUp: "Can the deepest cause be insufficient?",
      reply:
        "Yes. A timeout says what failed but the outer context identifies which request, operation and deadline were involved.",
      scenario: true,
    },
    {
      id: "trace-2",
      section: "Stack traces & breakpoints",
      title: "What is the difference between Step Into, Over and Out?",
      answer:
        "Into follows a call into its method. Over executes the current line without following calls. Out finishes the current method and returns to its caller.",
      followUp: "When is a watch expression dangerous?",
      reply:
        "Calling a getter that performs work or consuming an iterator can change the very state being investigated.",
    },
    {
      id: "trace-3",
      section: "Stack traces & breakpoints",
      title: "A NullPointerException disappears in debug mode. Why?",
      answer:
        "Debugging can change thread scheduling or execute code through variable display. Reproduce with controlled inputs, a barrier or a trace of state transitions.",
      followUp: "What is a useful breakpoint?",
      reply:
        "Break when the suspected reference is null at the first boundary where it should have been initialized.",
      scenario: true,
    },
    {
      id: "trace-4",
      section: "Stack traces & breakpoints",
      title: "Why preserve a cause when translating exceptions?",
      answer:
        "The caller gets a meaningful domain message and operators keep the original exception type and failing frames.",
      followUp: "Should every layer log and rethrow?",
      reply:
        "Usually log once where enough context exists. Repeated logging can look like multiple incidents.",
    },
    {
      id: "trace-5",
      section: "Stack traces & breakpoints",
      title: "How can I distinguish a compiler error from a runtime failure?",
      answer:
        "Compiler diagnostics point to invalid source before a class can run. Runtime exceptions report the active calls and values of an executing program.",
      followUp: "What if edits seem ignored?",
      reply:
        "Check the running build, classpath and output directory. Rebuild and verify which class was loaded.",
    },
    {
      id: "trace-6",
      section: "Stack traces & breakpoints",
      title: "What if a production stack line does not match my checkout?",
      answer:
        "Identify the deployed artifact version and match it to the source revision. Confirm whether line information was stripped.",
      followUp: "What evidence belongs in a bug report?",
      reply:
        "A minimal sanitized input, environment, expected and actual behavior, trace, diagnosis and a repeatable verification.",
      scenario: true,
    },
  ],
  check: [
    "The wrapper says invalid quantity. The cause points to parseInt() in quantity. What is the best next inspection?",
    1,
    [
      "Retry the whole import repeatedly",
      "A deterministic bad field will repeat the same failure.",
    ],
    [
      "Inspect the exact second field before conversion",
      "That distinguishes whitespace, missing text, invalid digits and out-of-range numbers.",
    ],
    [
      "Return zero from the catch",
      "That invents a quantity and hides bad records.",
    ],
  ],
  body: `The screen shows “Import failed”. The application logs show thirty lines of Java errors. You have five minutes to explain what happened. Start with one failing row, reproduce it, and find where valid input first turned into the wrong value.

## Find the smallest input that breaks

The import accepted \`book,12\` yesterday. Today it rejects \`book, 12 \`. Both quantities look like twelve on screen. Before changing the database or adding retries, pass just the second field to the number parser.

~~~unpack
int units = Integer.parseInt(" 12 ");
Integer|Class|Java provides number conversion helpers on this class.
.parseInt|Static method|Read a whole number written as text. If the text cannot be parsed, the assignment never happens.
" 12 "|Input|There is a space on either side. The method will throw NumberFormatException even though the digits are correct.
~~~

Try \`Integer.parseInt(" 12 ".strip())\`. This time the result is 12. Now try \`"1 2"\`. It should still fail. A fix that removes every space would silently change a broken entry into a valid order. Decide which input formats your importer actually promises to accept.

## Reproduce before editing

This importer reads two comma-separated fields. The second field should be a positive quantity. Run the original file once. Then uncomment the marked call to let the failure reach the JVM. You will get the full trace with line numbers for your copy of the file.

~~~java
public class ImportTrace {
    static int quantity(String row) {
        String[] fields = row.split(",", -1);
        return Integer.parseInt(fields[1]);
    }
    static int load(String row) {
        try {
            return quantity(row);
        } catch (NumberFormatException cause) {
            throw new IllegalArgumentException("Invalid quantity", cause);
        }
    }

    public static void main(String[] args) throws Exception {
        try {
            load("book, 12 ");
        } catch (IllegalArgumentException failure) {
            System.out.println(failure.getMessage());
            System.out.println(failure.getCause().getClass().getSimpleName());
        }
        // load("book, 12 ");
        System.out.println(load("book,12"));
    }
}
~~~

~~~output
Invalid quantity
NumberFormatException
12
~~~

The first two lines describe **one failed import**. \`quantity()\` calls the number parser, which throws NumberFormatException. The \`load()\` method catches it, adds the message “Invalid quantity” and passes the original error into the new exception’s constructor.

Read \`failure.getCause().getClass().getSimpleName()\` from left to right. Find the earlier error, ask for its class, then print just that class’s name. Without the cause argument we would lose this trail.

The last 12 comes from a different row, \`"book,12"\`. The sample input changed. To prove a repair, apply the whitespace fix to the parser and run both original inputs again.

## Step through the failure

Follow this four-step walkthrough of the call to load. At the conversion step, switch on strip and compare the same input. Then choose a row with missing digits. That second failure explains why a complete fix needs more than trimming.

~~~parser
~~~

## Read the trace in two passes

First read the outer exception and business message. It tells you which operation failed. Follow the Caused by chain to the deepest useful failure. In this case it is NumberFormatException. Now find the first frame belonging to your project in that cause. It points to \`ImportTrace.quantity\` beside parseInt().

~~~text
IllegalArgumentException: Invalid quantity
    at ImportTrace.load(...)
    at ImportTrace.main(...)
Caused by: NumberFormatException: For input string: " 12 "
    at java.base/java.lang.Integer.parseInt(...)
    at ImportTrace.quantity(...)
    at ImportTrace.load(...)
~~~

Each frame is one active method call. Read from the failing method down toward its callers. Lines abbreviated as “more” share frames with an enclosing exception. The excerpt omits line numbers deliberately so it stays accurate after your edits.

## Stop before the exception

1. In VS Code with Java debugging support or in IntelliJ, click the gutter beside \`return Integer.parseInt(fields[1]);\` and start Debug.
2. Inspect \`row\`, \`fields.length\` and \`fields[1].length()\`. The value has four characters. The two digits account for only two.
3. In Evaluate Expression compare \`fields[1]\` with \`fields[1].strip()\`. Step Over the conversion and observe the catch. Use an exception breakpoint for NumberFormatException when a framework catches it before you see it.
4. In the call stack select load. Confirm that the correct row entered the method. Use a conditional breakpoint such as \`row.contains(" 12 ")\` when a file has many valid rows.

> Jis line par error dikha, zaroori nahi galti wahi shuru hui. Value pehle kis method se aayi, ek call peeche jaake dekho.

## Repair the parser and prove it

If the format permits outer whitespace, replace the body of quantity with the code below. The format here excludes quoted commas. A full CSV importer needs a CSV parser.

~~~java
String[] fields = row.split(",", -1);
if (fields.length != 2) throw new IllegalArgumentException("Expected two fields");
String raw = fields[1].strip();
if (raw.isEmpty()) throw new IllegalArgumentException("Missing quantity");
int value = Integer.parseInt(raw);
if (value <= 0) throw new IllegalArgumentException("Quantity must be positive");
return value;
~~~

| Input | Expected after repair | Rule being tested |
|---|---|---|
| book, 12 | 12 | Permitted spaces |
| book, | Missing quantity | Empty last field |
| book | Expected two fields | No second field |
| book,0 | Quantity must be positive | Boundary |
| book,xyz | Invalid quantity with original cause | Wrong type |

After repair the first call succeeds silently because the try block only prints failures. Put \`System.out.println()\` around that call to see 12 twice. Keep the failing input as a regression test. Never log entire customer records to investigate one field.`,
};
