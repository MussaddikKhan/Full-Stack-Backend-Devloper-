export default {
  topic: "java",
  id: "threads",
  name: "Threads from zero",
  title: "What a thread actually does",
  related: ["executor", "threadlocal"],
  drills: [
    {
      id: "unsafe-stop",
      section: "Threads from zero",
      title: "Why avoid worker.stop() and worker.suspend()?",
      answer:
        "Imagine a transfer stopped after a debit and before the credit. An abrupt stop could leave other threads reading a broken balance. Freezing a worker while it holds a lock could block every other caller. These old Thread methods are deprecated and unsupported in recent JDKs.",
      followUp: "How can a worker finish safely?",
      reply:
        "Call worker.interrupt() to ask it to stop. Have the worker check for the signal between tasks, finish or undo its current change and release resources in a finally block.",
    },
    {
      id: "interrupt-status",
      section: "Threads from zero",
      title: "How do Thread.interrupted() and worker.isInterrupted() differ?",
      answer:
        "Thread.interrupted() checks the thread running this line and clears its interrupt flag. Calling worker.isInterrupted() checks the particular worker and leaves its flag alone. The flag is a yes or no signal that someone has requested interruption.",
      followUp: "What would two consecutive checks print?",
      reply:
        "If the current thread was interrupted once and no new signal arrives, two Thread.interrupted() calls give true then false. Two checks with Thread.currentThread().isInterrupted() would both see true if you started again with the flag set.",
    },
    {
      id: "thread-priority",
      section: "Threads from zero",
      title: "Does MAX_PRIORITY guarantee a platform thread runs first?",
      answer:
        "No. Platform priorities range from 1 to 10 with normal priority 5. Scheduling depends on the JVM and operating system.",
      followUp: "Can I set daemon status after starting a platform thread?",
      reply:
        "No. Configure it before worker.start() and define an explicit shutdown protocol for important work.",
    },
    {
      id: "threads-1",
      section: "Threads from zero",
      title: "Can I call worker.start() twice on the same Thread object?",
      answer:
        "No. The first call moves the thread out of its NEW state. Even after worker.join() returns, a second worker.start() throws IllegalThreadStateException. The job can be reused if its own data allows that.",
      followUp: "How would you run the same task again?",
      reply:
        "Use new Thread(job).start() for a second thread. For many jobs, give tasks to an executor so it can reuse existing worker threads.",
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
      title: "Does Thread.sleep(100) guarantee the worker has finished?",
      answer:
        "No. It asks the current thread to pause for about 100 milliseconds. A slow printer might take a whole second, and the scheduler decides when each thread runs.",
      followUp: "What if I only have 100 ms to wait?",
      reply:
        "Call worker.join(100) and check worker.isAlive() afterwards. A timed wait can end while the worker is still active. Decide what to do with unfinished work.",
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

## Who waits when we call worker.join()?

The program starts with a thread named \`main\`. For now, our clerk is \`main\`. It writes a tiny job description, \`Runnable job = () -> System.out.println("Receipt");\`. The arrow means “when someone runs this job, do the part on the right”. Creating the job prints nothing yet.

~~~unpack
Thread worker = new Thread(job, "printer");
Thread|Class|Java’s class for a thread of execution. Here the type tells you which methods you can call.
worker|Variable|This name refers to the new thread object. It is the word to the left of the dot in worker.start() and worker.join().
new Thread(job, "printer")|Constructor call|Give the thread a job and a name to print in the logs. It has not started the job yet.
~~~

Read \`worker.start()\` as the clerk saying “printer, you may begin”. The clerk is now free to serve someone else. Read \`worker.join()\` as “I, the clerk, must wait here until the printer finishes”. **The thread making the call waits.** If the printer finished early, the call returns straight away.

~~~sequence
Clerk|Accepted|Only main has run so far. The receipt cannot print before main calls worker.start().
Two threads|Either first|The printer can issue the receipt while main serves the next student. The scheduler decides who prints first.
Clerk|Closing|main has finished serving and has come back from worker.join(). We now know both jobs finished.
~~~

You may see a method with the same name on a future, an object for receiving a result. Compare the first tab with the others. Here we only need to know when printing ends, so we use the first one.

~~~waiting
thread
~~~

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

Here are two legal runs. Imagine the first column and the second column as two separate launches of \`FirstThread.java\`.

| Position | Printer gets time first | Clerk continues first |
| --- | --- | --- |
| 1 | Accepted | Accepted |
| 2 | Receipt on printer | Serving next student |
| 3 | Serving next student | Receipt on printer |
| 4 | Closing | Closing |

Why can only the middle lines swap? \`main\` prints Accepted **before** it calls \`worker.start()\`. The receipt can appear at any time after that start. The clerk prints “Serving next student” before calling \`worker.join()\`. Only when the printer has finished can the clerk reach Closing.

If both runs happen to look identical on your laptop, that proves only which order you observed. The calls to \`start()\` and \`join()\` are the evidence for what Java actually guarantees.

Now change \`worker.start()\` to \`worker.run()\`. The call behaves like an ordinary method. The work runs on main, so the name changes and the next student waits for printing to finish. The Thread object by itself did not start separate execution.

## Why a thread stops making progress

| State | One concrete reason |
| --- | --- |
| NEW | Created, before \`worker.start()\` |
| RUNNABLE | Executing or eligible for execution |
| BLOCKED | Waiting to enter an intrinsic monitor |
| WAITING | Waiting for a signal or for \`worker.join()\` to return |
| TIMED_WAITING | Sleeping or waiting with a time limit |
| TERMINATED | The \`run()\` method finished or failed |

A sleeping worker still owns locks it held before sleeping. A thread that calls \`wait()\` on a monitor temporarily releases that monitor. Waiting for an external service also consumes resources. Java’s reported state alone cannot tell you whether the CPU is busy. Inspect the stack and runtime metrics.

> Thread ko employee samjho aur Runnable ko kaam ki slip. Slip likhne se naya employee nahi aata. \`worker.start()\` se alag execution shuru hota hai.

## Stop work responsibly

Interrupting a thread is a cooperative request. If the caller is waiting in \`worker.join()\` or \`Thread.sleep(100)\`, interrupting that caller can make the method throw InterruptedException. A long computation can periodically check the interrupted flag. Swallowing the signal and running forever can prevent clean shutdown.

## Compare two schedules

Replace the lines from the worker declaration to the end of main with the following statements. Both starts occur before either wait.

~~~java
Thread a = new Thread(job, "first");
Thread b = new Thread(job, "second");
a.start();
b.start();
a.join();
b.join();
System.out.println("Closing");
~~~

Either worker may print first. Closing must be last because both joins completed. Move a.join() just above b.start(). Now first must finish before second can begin. A sleep cannot guarantee the same order on a slower machine.`,
};
