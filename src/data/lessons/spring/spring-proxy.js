export default {
  id: "spring-proxy",
  topic: "spring",
  group: "Spring Core",
  name: "AOP & proxy calls",
  title: "Why did three method calls produce only one audit entry?",
  lab: "CoreTest#proxyBoundary",
  drills: [
    {
      id: "spring-proxy-1",
      section: "AOP & proxy calls",
      title: "What is a join point in Spring AOP?",
      answer:
        "It is a place where advice can run. Spring's proxy-based AOP focuses on method execution.",
      followUp: "How is that different from a pointcut?",
      reply:
        "The pointcut is the selection rule that chooses which of those executions receive advice.",
    },
    {
      id: "spring-proxy-2",
      section: "AOP & proxy calls",
      title:
        "I annotated a private helper and the audit count stayed zero. Why?",
      answer:
        "A private helper is not an externally interceptable method on the proxy. Move the boundary to an accessible operation called through the managed bean.",
      followUp: "Would a class-based proxy alone solve it?",
      reply: "No. A subclass cannot override that private method.",
      scenario: true,
    },
    {
      id: "spring-proxy-3",
      section: "AOP & proxy calls",
      title:
        "What happens if around advice catches an exception and returns success?",
      answer:
        "Callers can believe the action succeeded. An outer transaction interceptor may also miss the failure it needed to see.",
      followUp: "How should logging advice handle failure?",
      reply:
        "Record safe context and propagate the original failure unless deliberately applying a defined recovery policy.",
    },
  ],
  related: ["aop"],
  check: [
    "The caller invokes proxy.pair() once and then proxy.single() once. How many calls does the audit proxy count?",
    2,
    ["One", "The second external call also crosses the proxy."],
    ["Four", "Two nested calls stay on the target."],
    ["Two", "The counter tracks entry through the proxy."],
  ],
  body: `The customer gets two labels. The audit report says one call. Both screens are telling the truth. To see how that can happen, follow the same piece of work through two different entry points.

## Begin with the two ordinary Java methods

~~~java
String single() { return "A"; }
String pair() { return single() + single(); }
~~~

By itself, this code has no audit feature. Calling \`pair()\` enters three method bodies in total. The body of \`pair()\` runs once. The body of \`single()\` runs twice. The two returned strings combine into **AA**.

Now suppose the receptionist must record each time a customer enters the print room. A customer who enters once and asks for two labels makes one entry. A customer who walks in twice for one label each makes two entries. Count at the door and you are measuring visits. Count at the printer and you are measuring labels.

Spring can put the equivalent of that door in front of a service. The object at the door is called a **proxy**. The object inside the room that prints the labels is the **target**.

## Put the wrapper on paper

A proxy is a second object that receives a call and can do extra work before or after passing it to the real object. Spring AOP uses this pattern for behavior shared by many methods. AOP stands for aspect-oriented programming. For example, ten services can share one rule for measuring how long calls take. An **aspect** groups a concern such as timing. A **pointcut** selects which method executions qualify. **Advice** is the work performed at that point.

~~~sequence
Caller|proxy.pair()|The client holds the wrapper. Its interceptor increments the counter from zero to one.
Target|single() twice|The real object calls its own method twice. Both calls stay on that object. Neither crosses the wrapper.
Return|AA, count 1|The wrapper receives the combined result and gives it to the caller. A later external single() call raises the count to two.
~~~

## Two identical results, three possible counts

| Code the caller runs | Labels | Entries recorded by our proxy |
| --- | --- | --- |
| \`proxy.pair()\` | AA | 1 |
| \`proxy.single() + proxy.single()\` | AA | 2 |
| \`target.pair()\` using a direct reference | AA | 0 |

Inside \`pair()\` the short call \`single()\` means \`this.single()\`. Here \`this\` is the real target. It already has control. It has no reason to go back out to the receptionist. This is **self-invocation**.

If the requirement is an audit entry for every printed label, logging every incoming call is the wrong measurement. Two labels can be printed by one call. Record the event where the label is actually issued, or give a separate printing component responsibility for issuing each label.

## Read one piece of advice

~~~java
factory.addAdvice((MethodInterceptor) call -> {
    calls.incrementAndGet();
    return call.proceed();
});
~~~

The interceptor receives a description of a method invocation. \`proceed()\` continues through any remaining interceptors to the target. Omitting it can skip the actual work. Calling it twice can execute the business action twice. To measure duration even when the target throws, record the end inside a finally block.

## Why transactions and caching have the same surprise

~~~java
public void importAll() {
    saveOne(); // same target object
}
@Transactional
public void saveOne() { /* write a row */ }
~~~

Under ordinary proxy-based transaction management, this local call cannot start the annotated boundary on its own. If the outer method already opened a transaction the write might participate in that existing transaction, hiding the problem. Put the unit of work on the externally invoked method or inject another bean that owns \`saveOne()\`.

> Annotation dikhti hai method par. Lekin extra kaam tab hota hai jab call us object se guzarti hai jo annotation ka rule lagata hai.

## Choose a proxy and prove the boundary

A JDK dynamic proxy implements interfaces. A class-based proxy subclasses the target, so it cannot override final or private methods. Neither strategy automatically reroutes an ordinary call through \`this\`. Test the bean obtained from the container and inspect actual behavior such as a rollback, instead of testing only for the presence of an annotation.

## A follow-up about partial imports

An interviewer asks, “If I move the annotation to \`importAll()\`, have I fixed it?” First ask what should survive a failure on row 90.

If the file is one price list that must take effect together, a single transaction around the import can make sense. A failure that triggers rollback should leave the previous list intact. If 89 unrelated rows should survive, that same transaction would lose useful work. Run the independent units through a separate transactional writer and record which ones finished. Retrying the file must also avoid inserting those 89 rows twice.

The proxy can apply the rule you choose. It cannot decide which promise you made to the customer.`,
};
