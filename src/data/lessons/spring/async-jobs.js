export default {
  id: "async-jobs",
  topic: "spring",
  group: "Build & operate",
  name: "Async jobs & saturation",
  title: "What happens when three reports meet one worker and one queue slot?",
  lab: "OperationsTest#boundedExecutor",
  drills: [
    {
      id: "async-jobs-1",
      section: "Async jobs & saturation",
      title: "Does waiting one second prove the worker started report A?",
      answer:
        "No. A busy machine may still be scheduling it. Have the worker signal that it has started, for instance using a CountDownLatch. Then you know when job B actually has to wait.",
      followUp: "Why include timeouts too?",
      reply:
        "A worker could fail before signalling. A timeout lets the waiting caller report that failure.",
    },
    {
      id: "async-jobs-2",
      section: "Async jobs & saturation",
      title: "Why can adding workers make report completion slower?",
      answer:
        "Each task may compete for a limited database connection or CPU quota. Extra workers can increase waiting and context switching.",
      followUp: "What would you measure together?",
      reply:
        "Active workers, database pool waits, queue age, CPU load and completed reports per minute.",
      scenario: true,
    },
    {
      id: "async-jobs-3",
      section: "Async jobs & saturation",
      title: "Is a successful executor submission a durable promise?",
      answer:
        "No. A process crash can discard queued in-memory work. Submission only proves that this executor accepted the task now.",
      followUp: "How do I make retries safe?",
      reply:
        "Use a stable job ID and enforce uniqueness for the final business effect or delivery record.",
    },
  ],
  related: ["report-jobs", "queue", "webclient", "rate"],
  check: [
    "One worker is busy, the only queue slot is full and the pool rejects excess work. What happens to the next submission?",
    0,
    ["It is rejected", "Neither a worker nor a queue slot is available."],
    [
      "It runs automatically on a second worker",
      "The configured maximum is one.",
    ],
    ["It waits in a new unlimited queue", "The queue is explicitly bounded."],
  ],
  body: `A student asks for a report of every book borrowed this year. Building it takes 30 seconds. Moving the work to another thread makes the button respond in a moment. A second student asks for the same report. A third follows. When will each file actually be ready?

## Two clocks are running

The **response time** measures how long the student waits for the website to reply. The **completion time** measures how long until a report exists. Changing one can leave the other completely unchanged.

Assume a single worker, room for one waiting job and a rule that rejects new work when both places are taken. Each report needs exactly 30 seconds of work.

| Time | Event | Worker | Waiting place |
| --- | --- | --- | --- |
| 9:00:00 | A arrives | A | Empty |
| 9:00:02 | B arrives | A | B |
| 9:00:03 | C arrives | A | B, so C is refused |
| 9:00:30 | A finishes | B | Empty |
| 9:01:00 | B finishes | Free | Empty |

B took 58 seconds from submission to completion. Its own work took only 30. If the team measures only how long the report method ran, the other 28 seconds vanish from the dashboard. That time was spent waiting for a turn.

## Put each job somewhere concrete

~~~sequence
First report|Running|A worker starts report A. It will be busy for the next 30 seconds.
Second report|Queued|The only worker is still occupied. B fills the only queue slot.
Third report|Rejected|The pool cannot add a worker or another queued job. Submission fails with TaskRejectedException.
~~~

An executor separates the thread submitting a task from the worker that runs it. The queue holds accepted work that has not started. A bounded queue makes overload visible while there is still a chance to respond honestly.

## Read the capacity settings

~~~java
var pool = new ThreadPoolTaskExecutor();
pool.setCorePoolSize(1);
pool.setMaxPoolSize(1);
pool.setQueueCapacity(1);
pool.initialize();
~~~

The first setting tells the pool how many workers to start as jobs arrive before it tries the queue. The second sets an upper limit on workers. The third is the number of waiting places. Here there is only one worker and the pool cannot create another for C.

Now change the numbers to two core workers, four maximum and a queue of ten. Suppose all the jobs are long enough to overlap. The first two start. Jobs 3 to 12 can go into the queue. Only when the queue is full does the usual pool try creating the third and fourth workers for jobs 13 and 14. Job 15 faces rejection if nothing has finished. This also means a newly arrived task can start before an older queued task. An extremely large queue can keep those extra workers from starting at all.

## Connect this to an annotated service

With \`@EnableAsync\`, a managed worker method can use \`@Async("reportsExecutor")\` to select a configured executor bean. Call it through the proxy. A local call on the same instance can execute on the request thread. Observe exceptions on the returned future or configure appropriate handling for void methods. Do not assume a request transaction follows a task into another thread.

> Request ko jaldi jawab dena aur report ko safely queue karna do alag kaam hain. Agar submission reject ho gayi, toh user ko success bolne ka proof kya hai?

## The worker starts too early

Consider a different ordering. A controller saves a report request in the database and calls an asynchronous worker with its ID. The worker starts immediately, looks up the ID and says “job missing”. A second later the row is there. Nobody reinserted it.

The controller was inside a transaction. The worker used a different one. When it looked, the controller had yet to commit. A fixed delay might hide the problem on a fast laptop and fail again on a busy server.

For work that can safely be missed, starting after a successful commit addresses the visibility issue. For a promised report, also consider what happens if the process stops after commit but before scheduling. Storing the pending job durably lets another worker find it later.

## Design the HTTP response for a real failure

If a request has not been accepted, return a documented overload response such as 503 for temporary capacity loss or 429 for a caller-specific limit. If accepted work must survive a restart, persist a job record and return 202 with a status URL only after durable acceptance. A worker can process that record, track attempts and avoid duplicate deliveries.

Measure queue age as well as size. A queue of ten two-hour reports is different from ten tiny lookups. Track failed submissions, running workers and downstream wait time before raising thread counts.

Suppose the caller receives \`202 Accepted\` with a link to \`/reports/81\`. A refresh might show queued, running, ready or failed. Only ready should offer the file. Verify that the person opening that link is allowed to see the report. A job number identifies work. It says nothing about who may download it.`,
};
