export default {
  topic: "java",
  id: "synchronized-views",
  name: "Synchronized collections",
  title: "Why a thread-safe list still receives duplicate bookings",
  related: [],
  drills: [
    {
      id: "synchronized-views-1",
      section: "Synchronized collections",
      title: "Do synchronized methods make check-then-add atomic?",
      answer:
        "Only a single method is protected for its own duration. Two calls leave a gap. Protect the whole rule with one shared monitor or choose an operation like Set.add() that expresses the decision directly.",
      followUp: "Can I put synchronized on two different service instances?",
      reply:
        "Their instance locks would differ. Everyone must coordinate through the same lock or shared storage.",
      scenario: true,
    },
    {
      id: "synchronized-views-2",
      section: "Synchronized collections",
      title:
        "What distinguishes Collections.synchronizedList() from CopyOnWriteArrayList?",
      answer:
        "A synchronized wrapper serializes individual operations. CopyOnWriteArrayList gives iterators a snapshot and pays for copying on changes.",
      followUp: "Which suits ten listeners and thousands of broadcasts?",
      reply:
        "Copy-on-write often fits if registrations rarely change and a new listener may wait until the next broadcast.",
    },
    {
      id: "synchronized-views-3",
      section: "Synchronized collections",
      title: "Why does an iterator still throw on a synchronized list?",
      answer:
        "An iterator spans multiple calls. A writer can structurally change the list between them. Hold the wrapper monitor for the traversal or copy under that monitor.",
      followUp: "Is catching ConcurrentModificationException a fix?",
      reply:
        "No. Detection is best effort. The report may even have sent some entries before the failure.",
      scenario: true,
    },
    {
      id: "synchronized-views-4",
      section: "Synchronized collections",
      title: "Can I wrap the same backing list twice for two teams?",
      answer:
        "Separate wrappers normally have separate locks. Edits through one can race with reads through the other. Create one wrapper and share it.",
      followUp: "Would an unmodifiable view be a snapshot?",
      reply:
        "No. A view can reflect changes through another reference. Copy under the appropriate lock for a stable membership list.",
    },
    {
      id: "synchronized-views-5",
      section: "Synchronized collections",
      title:
        "Which object should I lock when iterating a synchronized map’s values?",
      answer:
        "Lock the synchronized map returned by the factory. Its collection views use the map’s synchronization policy.",
      followUp: "Can I keep that lock while emailing users?",
      reply:
        "A slow send would stall other map operations. Copy the needed data first and handle failures outside the lock.",
      scenario: true,
    },
  ],
  check: [
    "Which operation protects the whole booking rule in OneBooking?",
    1,
    [
      "Two individual synchronized calls",
      "Each call releases the monitor independently.",
    ],
    [
      "The outer synchronized block on seats",
      "All cooperating callers use the same monitor from the check through the insertion.",
    ],
    [
      "A fresh lock created for each call",
      "Different calls would own different locks.",
    ],
  ],
  body: `You only want one entry for seat A. You wrap a list with \`Collections.synchronizedList()\`. Two users submit the same seat and both receive a confirmation. Did Java ignore the lock? Look at how often you released it.

## Count the decisions in a single if

~~~java
if (!seats.contains("A")) {
    seats.add("A");
}
~~~

One method checks for the seat. Another method adds it. The wrapper acquires and releases its lock once for each call. Someone else can run in between. The program below saves the two decisions so you can reproduce the problem every time.

~~~unpack
List<String> seats = Collections.synchronizedList(new ArrayList<>());
List<String>|Declared type|Callers can use list operations such as contains() and add().
Collections.synchronizedList|Static factory|Create a wrapper that locks individual operations on the supplied list.
new ArrayList<>()|Backing list|The entries still live here. Keep this reference private so no caller can bypass the wrapper.
~~~

## Give both callers a turn

~~~sequence
Mira|Missing|contains() returns false. The wrapper unlocks before Mira can call add().
Ali|Missing too|Ali checks in the same gap. No addition has happened yet.
Both add|[A, A]|Each add() completes safely. A List permits duplicates and cannot guess the business rule.
~~~

> Mira ne seat khali dekhi. Ali ne bhi seat khali dekhi. Dono ki observation sahi thi. Problem tab hui jab check aur booking ke beech kisi aur ko mauka mil gaya.

## Make a booking one operation

~~~java
import java.util.*;

public class OneBooking {
    static boolean book(List<String> seats, String id) {
        synchronized (seats) {
            if (seats.contains(id)) return false;
            return seats.add(id);
        }
    }

    public static void main(String[] args) throws Exception {
        List<String> seats = Collections.synchronizedList(new ArrayList<>());
        boolean mira = !seats.contains("A");
        boolean ali = !seats.contains("A");
        if (mira) seats.add("A");
        if (ali) seats.add("A");
        System.out.println(seats);
        seats.clear();
        System.out.println(book(seats, "A"));
        System.out.println(book(seats, "A"));
        System.out.println(seats);
    }
}
~~~

~~~output
[A, A]
true
false
[A]
~~~

One thread replays the two separate observations. That is a legal order for two callers. In \`book()\`, both the check and the change happen while we own the wrapper’s monitor. The calls inside can acquire the same monitor again because Java monitors are reentrant. Returning from the block releases it even on the early return.

If order and duplicates are irrelevant, simplify the model. \`Set<String> ids = ConcurrentHashMap.newKeySet();\` gives you a thread-safe set. Only the caller whose \`ids.add("A")\` returns true should issue the ticket. This still covers one running application. For several servers enforce the same rule in shared storage.

## Fix an iterator that fails during reporting

An iterator lives across many method calls. For a synchronized list, hold the lock on the returned wrapper during traversal. If sending each result is slow, copy the necessary values inside the lock and send afterwards.

~~~java
List<String> snapshot;
synchronized (seats) {
    snapshot = new ArrayList<>(seats);
}
snapshot.forEach(System.out::println);
~~~

A snapshot can be old by the time it appears. That is acceptable for a report. Recheck availability when booking. For a synchronized map, lock the map itself while copying its key set. Locking an unrelated view will not coordinate with writers.`,
};
