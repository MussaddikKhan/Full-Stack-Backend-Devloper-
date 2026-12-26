export default {
  topic: "java",
  id: "escape",
  name: "JIT & escape analysis",
  title: "Does every new object cost a heap allocation?",
  related: [],
  drills: [
    {
      id: "escape-1",
      section: "JIT & escape analysis",
      title:
        "Does declaring fare final force the JVM to remove its allocation?",
      answer:
        "No. It prevents reassignment of the local variable. The object can still escape through a call or a field.",
      followUp: "Can immutable objects escape?",
      reply:
        "Yes. An immutable object in a shared list is still visible to other code.",
    },
    {
      id: "escape-2",
      section: "JIT & escape analysis",
      title: "Why did the same method allocate after a refactor?",
      answer:
        "A new call may prevent inlining or pass the object to code that stores it. The compiler has different information about the reference.",
      followUp: "How would you confirm it?",
      reply:
        "Compare warmed runs on the same JDK with allocation profiles and examine the changed call path before blaming syntax.",
      scenario: true,
    },
    {
      id: "escape-3",
      section: "JIT & escape analysis",
      title: "Does returning an object always force heap allocation?",
      answer:
        "It leaves the source method. If the method is inlined and the caller only reads fields, the compiler may still eliminate the allocation.",
      followUp: "Is this guaranteed by Java?",
      reply:
        "No. Results must be correct on both an interpreter and an optimizing JVM.",
    },
    {
      id: "escape-4",
      section: "JIT & escape analysis",
      title: "What is lock elimination?",
      answer:
        "If a compiler proves a lock object cannot be shared, it may remove synchronization that no other thread could observe.",
      followUp: "Can I remove locking from shared history for the same reason?",
      reply:
        "No. A shared mutable list can be reached by other threads and needs a deliberate concurrency policy.",
    },
    {
      id: "escape-5",
      section: "JIT & escape analysis",
      title: "Should we reuse one mutable Fare for every request?",
      answer:
        "Doing so risks one request overwriting another and makes it hard to preserve history. First identify whether temporary fares actually cause pressure.",
      followUp: "When does pooling make more sense?",
      reply:
        "Expensive limited resources such as database connections can justify a pool, with explicit borrowing and cleanup.",
      scenario: true,
    },
  ],
  check: [
    "Which statement does the program output prove?",
    1,
    [
      "The JIT removed exactly one allocation",
      "No allocation measurement was taken.",
    ],
    [
      "Only recordTrip() left a Fare in history",
      "The observed sizes change from zero to one.",
    ],
    [
      "Every record lives on the stack",
      "Java provides no such storage guarantee.",
    ],
  ],
  body: `A fare calculation creates a pair of numbers, uses them once and returns a total. A reviewer wants to replace the pair with two shared fields to save memory. Before changing the design, ask what the running JVM actually needs to keep.

## Separate the source from the machine code

A Java \`new\` expression describes creating an object with the behavior required by the language. HotSpot can watch frequently executed methods and compile them into optimized machine code. If it can prove no other code needs the object itself, the calculation may survive without a physical object allocation.

~~~unpack
Fare fare = new Fare(km * 10, 5);
Fare|Record class|The pair holds the distance charge and the booking fee.
fare|Local reference|A variable local to the method. This alone does not prove the object stays local.
new Fare(km * 10, 5)|Construction|Java must preserve the calculation and any observable constructor effects even when it optimizes storage.
~~~

## Ask where the reference goes

**Escape analysis** asks whether another part of the program can obtain the reference. **Scalar replacement** is one optimization that can follow. The compiler can work with the individual values, or scalars, directly.

~~~sequence
Source|Fare(30, 5)|The code asks for a pair and reads both components.
Possible optimization|30 + 5|If only the numbers matter, a compiler may keep them separately and remove the allocation.
Published object|history[0]|If another caller needs the actual object from a shared history, it must be available as an object.
~~~

> Code mein \`new\` dikh raha hai. Machine ko sach mein poora object rakhna pada ya sirf do numbers se kaam chal gaya, ye output dekhkar decide nahi kar sakte.

This is why “all local objects go on the stack” is misleading. An optimized object may have no separate storage at all. A local reference can also point to an object that survives long after the method returns.

## Compare two equally priced journeys

~~~java
import java.util.*;

public class FareHistory {
    record Fare(int distance, int fee) {}
    static final List<Fare> history = new ArrayList<>();

    static int quote(int km) {
        Fare fare = new Fare(km * 10, 5);
        return fare.distance() + fare.fee();
    }

    static int recordTrip(int km) {
        Fare fare = new Fare(km * 10, 5);
        history.add(fare);
        return fare.distance() + fare.fee();
    }

    public static void main(String[] args) throws Exception {
        System.out.println("Quote " + quote(3));
        System.out.println("Stored after quote " + history.size());
        System.out.println("Trip " + recordTrip(3));
        System.out.println("Stored after trip " + history.size());
    }
}
~~~

~~~output
Quote 35
Stored after quote 0
Trip 35
Stored after trip 1
~~~

The output proves which pair the application **retains**. It cannot tell you whether the first call allocated. With just one call the JVM may still be interpreting the method. Even a method that returns an object may become optimizable when it is inlined, meaning the compiler considers its body together with its caller.

## Test a performance claim without fooling yourself

Imagine timing a loop that calls \`quote(3)\` and ignores the result. The compiler may calculate a constant once or remove the entire unused calculation. A very fast loop might be measuring almost nothing.

For a real comparison use a Java Microbenchmark Harness (JMH) benchmark that varies input and returns the result. Warm up and use separate JVM runs. With \`-prof gc\` compare allocated bytes per operation as well as time. Keep the business behavior identical across variants. The two methods above deliberately do different work, so they are a teaching example, not competing benchmark implementations.

If production profiles show memory pressure, separate **allocation rate** (bytes created each second) from **retention** (what stays live). Removing unused history entries addresses retention. Pooling tiny mutable objects can instead keep them alive longer and introduce sharing bugs.`,
};
