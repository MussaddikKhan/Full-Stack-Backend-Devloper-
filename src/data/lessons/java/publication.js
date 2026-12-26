export default {
  topic: "java",
  id: "publication",
  name: "Safe publication & reordering",
  title: "If the flag says ready, can I trust the data?",
  related: [],
  drills: [
    {
      id: "publication-1",
      section: "Safe publication & reordering",
      title: "Which results can the original quote() return?",
      answer:
        "It can return -1 if it sees false. Seeing true allows 40 or even the initial zero because the two plain fields race.",
      followUp: "After making ready volatile, can it still return -1?",
      reply:
        "Yes. The reader may arrive before the signal. Visibility cannot make an unfinished operation finish.",
    },
    {
      id: "publication-2",
      section: "Safe publication & reordering",
      title: "Does Thread.onSpinWait() make a plain flag safe?",
      answer:
        "No. It is a hint that a loop is busy waiting. It does not create a memory ordering guarantee.",
      followUp: "Would Thread.sleep() fix visibility?",
      reply:
        "No. Sleeping changes timing. Use a defined handoff such as a volatile access or a lock.",
    },
    {
      id: "publication-3",
      section: "Safe publication & reordering",
      title: "Why did a request combine a new fee with an old version?",
      answer:
        "Reading current twice gives the updater an opportunity to replace it between reads. Both reads can be legal and still belong to different snapshots.",
      followUp: "What exact line fixes it?",
      reply:
        "Read Rates seen = current once and access both fields through seen.",
      scenario: true,
    },
    {
      id: "publication-4",
      section: "Safe publication & reordering",
      title: "What does successful worker.join() guarantee?",
      answer:
        "After a thread has terminated and join() returns normally, its actions happen-before the joining thread continues. The caller can read the finished result.",
      followUp: "Can I always rely on a timed join?",
      reply:
        "Only after confirming termination. The timeout may expire while the worker still runs.",
    },
    {
      id: "publication-5",
      section: "Safe publication & reordering",
      title: "Is incrementing a volatile version safe with two writers?",
      answer:
        "Both can read version 5 and publish 6. Visibility of a reference cannot combine the read, calculation and replacement into one operation.",
      followUp: "What would you change?",
      reply:
        "Serialize updates under a lock or retry a compare-and-set on an AtomicReference holding the entire snapshot.",
      scenario: true,
    },
  ],
  check: [
    "Which reader can use the one-time volatile signal to get the published fee?",
    0,
    [
      "Check ready first and then read fee if true",
      "The fee read follows the handoff.",
    ],
    [
      "Copy fee and then check ready",
      "The signal cannot repair an earlier local copy.",
    ],
    [
      "Sleep and read a plain fee",
      "Time passing gives no visibility guarantee.",
    ],
  ],
  body: `A background worker loads a fee of ₹40. A request thread checks a flag and reads the fee. You set the fee first and the flag second, yet a reviewer says there is no guarantee that the other thread reads 40. Let's find the missing guarantee.

## Read the broken handoff in two directions

~~~java
int fee;            // starts at 0
boolean ready;      // starts at false

void load() {
    fee = 40;
    ready = true;
}

int quote() {
    return ready ? fee : -1;
}
~~~

Read down \`load()\` first. Within that thread the assignments have a clear order. Now move across to another thread running \`quote()\`. No lock, volatile field or other handoff connects them here. The Java Memory Model describes which results another thread may observe. Seeing \`true\` and then the original zero is allowed in this race.

A compiler or processor can reorder operations when the allowed behavior is preserved. You cannot diagnose a specific instruction shuffle from a surprising printout. The problem already exists in the source because the guarantee is missing, even if your laptop prints 40 every time.

## Build a chain you can explain

Change the declaration of \`ready\` to \`volatile boolean ready;\`. For this one-time handoff we get three links.

~~~sequence
Writer|fee = 40|The fee assignment comes before the volatile write to ready in the writer’s program order.
Handoff|ready = true|A write to a volatile field happens-before a subsequent read of that field. The reader sees the signal.
Reader|read fee|The reader fetches the fee after checking the flag. The earlier fee write is now visible too.
~~~

> Pehle fee likho, phir ready ka signal do. Doosri taraf pehle signal check karo, phir fee padho. Agar fee pehle hi copy kar li thi, toh baad ka signal purani copy ko update nahi karega.

**Happens-before** lets you connect those links. It gives a visibility and ordering guarantee, not a stopwatch measurement. If the reader looked up the fee before checking the flag, it could already be holding a stale number.

## Replace both fields with one snapshot

A second refresh makes a boolean awkward. If it is already true, which price list did the reader get? Publish a single immutable object containing both pieces of data.

~~~unpack
private volatile Rates current;
volatile|Field modifier|Writing this reference publishes the completed snapshot to readers that observe it.
Rates|Record type|This value groups a version number with a fee. Both components here are primitive and final.
current|Shared reference|Null means there has been no successful load. Copy the reference once per request.
~~~

~~~java
public class FeeSnapshot {
    record Rates(int version, int fee) {}
    private volatile Rates current;

    String quote() {
        Rates seen = current;
        if (seen == null) return "Loading";
        return "v" + seen.version() + " charges " + seen.fee();
    }

    public static void main(String[] args) throws Exception {
        FeeSnapshot shop = new FeeSnapshot();
        System.out.println(shop.quote());
        Thread loader = new Thread(() -> shop.current = new Rates(1, 40));
        loader.start();
        Rates first;
        while ((first = shop.current) == null) {
            Thread.onSpinWait();
        }
        shop.current = new Rates(2, 55);
        System.out.println("Saved fee " + first.fee());
        System.out.println(shop.quote());
        loader.join();
    }
}
~~~

~~~output
Loading
Saved fee 40
v2 charges 55
~~~

The local variable \`first\` still refers to version one after the shared field moves to version two. That is why a quote can finish with the rules it started with. The short polling loop is only for the demonstration. For a slow load, return a loading response or use a future with a deadline.

## Check the edges of the promise

Publishing an object does not protect later edits to its contents. A record with a mutable list can still change through an old reference. Copy the list and use immutable elements. Also check for \`this\` escaping a constructor, for example by registering a callback before the fields are assigned. Create the instance completely, then register it.`,
};
