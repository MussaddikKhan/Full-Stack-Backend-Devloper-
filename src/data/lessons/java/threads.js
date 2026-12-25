export default {
  topic: "java",
  id: "threads",
  name: "Threads from zero",
  title: "What a thread actually does",
  related: ["executor", "threadlocal"],
  drills: [
    {
      id: "threads-1",
      section: "Threads from zero",
      title: "Can I start the same Thread object twice?",
      answer:
        "No. A thread can transition out of NEW only once. A second start throws IllegalThreadStateException.",
      followUp: "Can I reuse a Runnable?",
      reply:
        "Yes, provided its state is safe for how it is shared. Submit it to workers or create new threads.",
    },
    {
      id: "threads-2",
      section: "Threads from zero",
      scenario: true,
      title: "What if a worker throws an uncaught runtime exception?",
      answer:
        "That thread terminates and its uncaught exception handler can report the error. A surrounding try in the thread that started it does not catch it.",
      followUp: "How can the caller observe task failure?",
      reply:
        "Submit a Callable and inspect the Future, or attach completion handling to a CompletableFuture.",
    },
    {
      id: "threads-3",
      section: "Threads from zero",
      title: "What is a daemon thread?",
      answer:
        "For platform threads it is a background thread that does not keep the JVM alive once all non-daemon threads finish.",
      followUp: "Where is this dangerous?",
      reply:
        "A daemon worker writing a final audit record may stop during shutdown. Store important work durably before acknowledging it.",
    },
    {
      id: "threads-4",
      section: "Threads from zero",
      title: "Does Thread.sleep guarantee another particular thread will run?",
      answer:
        "No. It delays the caller. The scheduler decides what else runs and when the caller resumes.",
      followUp: "What should enforce completion order?",
      reply:
        "Use join, a future, a latch or another explicit coordination mechanism suited to the dependency.",
    },
    {
      id: "threads-5",
      section: "Threads from zero",
      title: "How does a Callable differ from a Runnable?",
      answer:
        "Callable returns a value and can declare checked exceptions. Runnable runs an action with no result and no checked exception in its signature.",
      followUp: "How might I use that for reports?",
      reply:
        "Use Callable for a task returning a report ID. Collect the ID or error through its Future.",
    },
  ],
  body: `Imagine a counter at a library. A student needs a receipt printed. If the clerk waits at the printer, nobody else gets served. A second worker could print while the first serves students. But now both may reach for the same register. Concurrency creates both the opportunity and the problem.

## Process, thread and task

Running \`java App\` starts an operating-system process containing a JVM. Inside that process, a **thread** follows a sequence of instructions. Each thread has its own stack of method calls. Threads in one JVM can refer to the same objects. A **task** describes work, such as printing a receipt. A thread is what runs it.

Concurrency means more than one activity can make progress during an interval. A single CPU core can switch between activities. Parallelism means work actually executes at the same time, for example on two cores. A program can be concurrent on one core and still have races.

## Start your first thread

~~~java
public class FirstThread {
    public static void main(String[] args)
            throws InterruptedException {
        Runnable job = () -> System.out.println(
            "Receipt on " + Thread.currentThread().getName());
        Thread worker = new Thread(job, "printer");
        System.out.println("Accepted");
        worker.start();
        System.out.println("Serving next student");
        worker.join();
        System.out.println("Closing");
    }
}
~~~

Save this as \`FirstThread.java\`. Predict the order before running. Accepted must come first. Receipt and Serving next student can appear in either order. Closing appears after both because the main thread waits for the worker to finish.

Now change \`worker.start()\` to \`worker.run()\`. The call behaves like an ordinary method. The work runs on main, so the name changes and the next student waits for printing to finish. The Thread object by itself did not start separate execution.

## Why a thread stops making progress

| State | One concrete reason |
| --- | --- |
| NEW | Constructed, start has not been called |
| RUNNABLE | Executing or eligible for execution |
| BLOCKED | Waiting to enter an intrinsic monitor |
| WAITING | Waiting indefinitely for a signal or join |
| TIMED_WAITING | Sleeping or waiting with a time limit |
| TERMINATED | The run method finished or failed |

A sleeping worker still owns locks it held before sleeping. A thread that calls \`wait()\` on a monitor temporarily releases that monitor. Waiting for an external service also consumes resources. Java’s reported state alone cannot tell you whether the CPU is busy. Inspect the stack and runtime metrics.

> Thread ko employee samjho aur Runnable ko kaam ki slip. Slip likhne se naya employee nahi aata. start karne se alag execution shuru hota hai.

## Stop work responsibly

Interrupting a thread is a cooperative request. Methods such as sleep and join can react by throwing InterruptedException. A long computation can periodically check the interrupted flag. Swallowing the signal and running forever can prevent clean shutdown.

**Exercise.** Start two workers before calling join on either. Then start and join the first before starting the second. Draw the timeline. Only the first arrangement lets the two jobs overlap. Do not use sleep to prove order. A slower machine can invalidate that guess.`,
};
