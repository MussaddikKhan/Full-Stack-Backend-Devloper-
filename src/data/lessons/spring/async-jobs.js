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
      title: "Why use a latch in this test instead of sleep()?",
      answer:
        "The latch proves the first job has reached the waiting point. A sleep guesses when the worker will run and can make the test flaky.",
      followUp: "Why include timeouts too?",
      reply:
        "They stop a failed synchronization assumption from hanging the suite indefinitely.",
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
    "The lab has one running worker and one queued task. What happens to the next submission?",
    0,
    ["It is rejected", "Neither a worker nor a queue slot is available."],
    [
      "It runs automatically on a second worker",
      "The configured maximum is one.",
    ],
    ["It waits in a new unlimited queue", "The queue is explicitly bounded."],
  ],
  body: `A reports endpoint accepts every request and says “We will email you”. On a busy day some files never arrive. The team adds \`@Async\`, but the database can still run only a few reports at a time. Decide what it means for this endpoint to accept work.

## Put each job somewhere concrete

~~~sequence
First report|Running|A worker starts report A. The test holds it at a latch so it cannot finish early.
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

The core size controls the workers normally created as work arrives. Beyond that, the standard pool tries the queue before expanding towards its maximum. An extremely large queue can therefore prevent the extra workers you thought you had configured from ever starting. The lab chooses one for both sizes to make the third submission deterministic.

## Connect this to an annotated service

With \`@EnableAsync\`, a managed worker method can use \`@Async("reportsExecutor")\` to select a configured executor bean. Call it through the proxy. A local call on the same instance can execute on the request thread. Observe exceptions on the returned future or configure appropriate handling for void methods. Do not assume a request transaction follows a task into another thread.

> Request ko jaldi jawab dena aur report ko safely queue karna do alag kaam hain. Agar submission reject ho gayi, toh user ko success bolne ka proof kya hai?

## Design the HTTP response for a real failure

If a request has not been accepted, return a documented overload response such as 503 for temporary capacity loss or 429 for a caller-specific limit. If accepted work must survive a restart, persist a job record and return 202 with a status URL only after durable acceptance. A worker can process that record, track attempts and avoid duplicate deliveries.

Measure queue age as well as size. A queue of ten two-hour reports is different from ten tiny lookups. Track failed submissions, running workers and downstream wait time before raising thread counts.`,
};
