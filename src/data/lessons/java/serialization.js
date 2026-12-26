export default {
  topic: "java",
  id: "serialization",
  name: "Serialization & transient",
  title: "What survives a Java object round trip?",
  related: [],
  drills: [
    {
      id: "serialization-1",
      section: "Serialization & transient",
      title: "How does Externalizable differ from Serializable?",
      answer:
        "Externalizable supplies readExternal() and writeExternal() to control the data format explicitly. Reconstruction requires a public no-argument constructor.",
      followUp: "What cost comes with that control?",
      reply:
        "The code must maintain field order, validation and version handling.",
    },
    {
      id: "serialization-2",
      section: "Serialization & transient",
      title: "A field contains a live connection. Should I serialize it?",
      answer:
        "No. Keep the connection out of the serialized form and reacquire resources explicitly when needed.",
      followUp: "Can transient protect all sensitive information?",
      reply:
        "No. It affects default serialization of that field. Other references or custom serialization could still expose data.",
      scenario: true,
    },
    {
      id: "serialization-3",
      section: "Serialization & transient",
      title: "Why declare serialVersionUID explicitly?",
      answer:
        "It stabilizes the identifier used for certain compatibility checks instead of relying on a generated value that may change with class details.",
      followUp: "Does matching the ID guarantee compatibility?",
      reply: "No. Data and invariants still need compatible definitions.",
    },
    {
      id: "serialization-4",
      section: "Serialization & transient",
      title: "Which constructor runs for ordinary Serializable reconstruction?",
      answer:
        "The first non-serializable superclass is initialized through its accessible no-argument constructor. Ordinary serializable subclass construction is bypassed.",
      followUp: "What should I check after reading?",
      reply:
        "Required fields and invariants that a normal constructor would have enforced.",
    },
  ],
  check: [
    "Why does preview print null?",
    2,
    ["All fields are lost", "The name was restored."],
    ["The static format changed", "It is unrelated to preview."],
    [
      "Default serialization skips transient state",
      "The instance initializer did not rebuild it.",
    ],
  ],
  body: `A saved report restores the correct name but its temporary preview is missing. Decide which state belongs in durable data and which state should be rebuilt.

## What should travel with a saved report?

A report has a name, a temporary preview and an application-wide format setting. You save it to bytes today and open it next week. Should it remember every one of those values? Java’s default object serialization has different rules for each kind of field.

~~~unpack
transient String preview = "draft";
transient|Keyword|Leave this field out when Java writes the object using default serialization.
String preview|Instance field|Each report can have its own preview. The program can rebuild it from the saved information.
"draft"|Initializer|Used when constructing a new report. Ordinary initialization of this serializable class is skipped when restoring it from the stream.
~~~

The restored name is Sales because it travelled with the object. The preview comes back as \`null\`. The static format value belongs to the class and still reads 2 because we changed it after saving. If you require a preview on every restored report, rebuild and validate it explicitly.

## Trace the object graph

Ordinary Java serialization writes instance state for Serializable objects and follows non-transient references. Static fields belong to a class. Transient fields are skipped by the default mechanism. An unexpected non-serializable object along a reachable path can trigger NotSerializableException.

Use only bytes created by this local example. Native deserialization of untrusted input can be dangerous. For external APIs prefer explicit schemas, size limits and validation.

## Round-trip a local value

~~~java
import java.io.*;

public class ReportState {
    static class Report implements Serializable {
        private static final long serialVersionUID = 1L;
        String name = "Sales";
        transient String preview = "draft";
        static int format = 1;
    }

    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        try (var out = new ObjectOutputStream(bytes)) {
            out.writeObject(new Report());
        }
        Report.format = 2;
        try (var in = new ObjectInputStream(
                new ByteArrayInputStream(bytes.toByteArray()))) {
            Report copy = (Report) in.readObject();
            System.out.println(copy.name);
            System.out.println(copy.preview);
            System.out.println(Report.format);
        }
    }
}
~~~

~~~output
Sales
null
2
~~~

The restored name is Sales because the default format saved that instance field. The preview prints null. \`transient\` excluded the value and the ordinary initializer in the serializable Report class did not rerun while restoring it. A new Report constructed normally would still start with “draft”.

The last 2 comes from the currently loaded class. We changed \`Report.format\` **after** saving the bytes. A static field belongs to the class, so reopening one old report cannot reset it for every other report in the application.

For a quick check, give the preview a different initializer and repeat the round trip. It will still restore as null. Rebuild a required preview from trusted stored data instead of depending on that initializer.

> Object ke saath instance data gaya. Static field class ki thi aur transient preview save hi nahi hua.

## Debug a version mismatch

A serialVersionUID mismatch can cause InvalidClassException. Compare the serialized type definition with the reading version. Keeping a stable ID signals an intended compatible form but cannot turn every field change into a compatible change. Test a fixture from the previous version and validate restored invariants.`,
};
