export default {
  topic: "java",
  id: "fork-join",
  name: "ForkJoinPool & work stealing",
  title: "How can idle workers help finish one large bill?",
  related: [],
  drills: [
    {
      id: "fork-join-1",
      section: "ForkJoinPool & work stealing",
      title: "Does left.fork() start a new Thread?",
      answer:
        "It schedules a task for execution. An existing worker can run it, including the worker that created it.",
      followUp: "Why compute the right side directly?",
      reply:
        "The current worker stays productive while another worker can steal the left side. It also saves a queue operation.",
    },
    {
      id: "fork-join-2",
      section: "ForkJoinPool & work stealing",
      title: "How does left.join() differ from worker.join()?",
      answer:
        "Here left is a ForkJoinTask and join() returns the task result. A Thread named worker has a join() method that waits for thread termination and returns void.",
      followUp: "Does a pool worker terminate after one sum?",
      reply:
        "Normally it stays alive to serve more tasks. Waiting for the whole worker would be the wrong dependency.",
    },
    {
      id: "fork-join-3",
      section: "ForkJoinPool & work stealing",
      title: "Why is the total inconsistent after I added a shared counter?",
      answer:
        "Two leaves can overwrite each other's updates. Keep each subtotal in a local variable and combine the returned values.",
      followUp: "Would an AtomicLong work?",
      reply:
        "It could protect updates, but all leaves would compete on the same counter. Independent partial results usually scale better.",
      scenario: true,
    },
    {
      id: "fork-join-4",
      section: "ForkJoinPool & work stealing",
      title: "What goes wrong with a threshold of zero?",
      answer:
        "A range of length one splits into an empty range and another length-one range. The latter never shrinks, so recursion can exhaust the stack.",
      followUp: "What test catches this?",
      reply:
        "A one-element input must reach the direct calculation immediately.",
    },
    {
      id: "fork-join-5",
      section: "ForkJoinPool & work stealing",
      title: "When could one feature slow down unrelated parallel work?",
      answer:
        "Parallel streams and default asynchronous operations often use the common pool. Blocking its workers can delay unrelated tasks.",
      followUp: "What would you measure?",
      reply:
        "Compare queued work, active workers and thread stacks to see whether workers compute, wait for I/O or wait for locks.",
      scenario: true,
    },
  ],
  check: [
    "For indexes [2, 5), what is the last index read?",
    1,
    ["5", "The upper boundary is excluded."],
    ["4", "The loop stops as soon as i reaches 5."],
    ["3", "Index 4 still belongs to this range."],
  ],
  body: `Eight invoice amounts need one total. A worker could add all eight. For a much larger CPU-heavy calculation, we may want other cores to help. The interesting part is deciding where work waits and how the partial answers get back together.

## Draw a tree with a stopping rule

Use a range whose start is included and end is excluded. The range from 0 to 8 has eight items. Split it at 4 and the two halves share no item. When a range has at most two entries, add directly. That cutoff is the **threshold**.

~~~sequence
Whole range|[0, 8)|The root task owns all eight amounts. Each child will receive the same array and different boundaries.
Two halves|10 + 26|The left task totals 1 through 4. The right task totals 5 through 8.
Four leaves|3, 7, 11, 15|Each leaf reads two numbers. Combine neighbouring results on the way back up to get 36.
~~~

> Left wala kaam queue mein rakha aur right khud kar liya. Jab dono ka answer chahiye tab \`left.join()\` se left ka result lete hain. Poore worker ke band hone ka wait nahi karte.

The class \`RecursiveTask<Long>\` represents work that produces a value. Override \`compute()\` with the split rule. A \`RecursiveAction\` is useful when the work has no return value.

## Keep one half and offer the other

~~~unpack
return right.compute() + left.join();
right.compute()|Ordinary method call|This worker calculates the right half immediately.
+|Combine|Add the two independent subtotals once both are available.
left.join()|ForkJoinTask method|Get the left subtotal. A pool worker may help execute work while resolving this dependency.
~~~

Before that return statement we call \`left.fork()\`. In a pool worker, this typically pushes the task onto its own double-ended queue. In the default mode the owner tends to take recent work from one end. An idle worker can steal older work from the other end, often taking a bigger branch. The exact worker assignment can change between runs.

## Trace a complete calculation

~~~java
import java.util.concurrent.*;

public class InvoiceTree {
    static class Sum extends RecursiveTask<Long> {
        final int[] a;
        final int start, end;
        Sum(int[] a, int start, int end) {
            this.a = a;
            this.start = start;
            this.end = end;
        }

        protected Long compute() {
            if (end - start <= 2) {
                long sum = 0;
                for (int i = start; i < end; i++) sum += a[i];
                return sum;
            }
            int mid = start + (end - start) / 2;
            Sum left = new Sum(a, start, mid);
            Sum right = new Sum(a, mid, end);
            left.fork();
            return right.compute() + left.join();
        }
    }

    public static void main(String[] args) throws Exception {
        int[] costs = {1, 2, 3, 4, 5, 6, 7, 8};
        ForkJoinPool workers = new ForkJoinPool(2);
        try {
            System.out.println(workers.invoke(new Sum(costs, 0, costs.length)));
            System.out.println(workers.invoke(new Sum(costs, 2, 5)));
        } finally {
            workers.shutdown();
        }
    }
}
~~~

~~~output
36
12
~~~

The second call includes indexes 2, 3 and 4. Their values are 3, 4 and 5. A common off-by-one bug adds index 5 too. Try a one-element range and an empty range before trying a million invoices.

## Debug a slower parallel version

A threshold of two is for tracing. For eight additions the task objects and queues usually cost more than the arithmetic. Start with a sequential baseline. Measure realistic data sizes, CPU time and allocation, then tune the cutoff. A split that produces many tiny tasks can be slower even with every core busy.

If each leaf waits for a database connection, idle CPU is a clue. Work stealing helps when runnable work exists. It cannot manufacture database connections. Keep blocking calls separate, limit their concurrency and avoid holding a lock across a join.`,
};
