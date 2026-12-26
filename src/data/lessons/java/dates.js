export default {
  topic: "java",
  id: "dates",
  name: "Date, time & zones",
  title: "Calculating a deadline across time zones",
  related: [],
  drills: [
    {
      id: "business-zone",
      section: "Date, time & zones",
      title: "Can two calendar dates describe the same instant?",
      answer:
        "Yes. An instant near midnight can fall on different days in different zones.",
      followUp: "What defines one day of sales?",
      reply:
        "Use the agreed business zone and convert both local day boundaries to instants. A local day can have a duration other than 24 hours.",
      scenario: true,
    },
    {
      id: "dates-1",
      section: "Date, time & zones",
      title: "Why prefer DateTimeFormatter over a shared SimpleDateFormat?",
      answer:
        "DateTimeFormatter is immutable and thread-safe. SimpleDateFormat has mutable state and sharing it unsafely can corrupt parsing.",
      followUp: "How do I avoid accidental locale changes?",
      reply: "Specify the locale explicitly for language-dependent formats.",
    },
    {
      id: "dates-2",
      section: "Date, time & zones",
      title: "Why can YYYY print the wrong apparent year near January?",
      answer:
        "Uppercase Y is a week-based year. It can differ from the calendar year around week boundaries.",
      followUp: "What pattern fits ordinary ISO calendar dates?",
      reply: "Use ISO_LOCAL_DATE or uuuu-MM-dd with appropriate parsing rules.",
      scenario: true,
    },
    {
      id: "dates-3",
      section: "Date, time & zones",
      title: "What if a local time occurs twice?",
      answer:
        "An offset change can create an overlap. Ask which occurrence is intended and choose the offset explicitly.",
      followUp: "What if a local time does not exist?",
      reply:
        "Define a gap policy such as rejecting it or moving to the next valid time and test it.",
    },
    {
      id: "dates-4",
      section: "Date, time & zones",
      title: "How do I calculate elapsed time in a performance test?",
      answer:
        "Use differences from System.nanoTime() for elapsed measurements within a running JVM.",
      followUp: "When would Instant be better?",
      reply:
        "For a timestamp that can be recorded and compared across systems with suitable clock synchronization.",
    },
  ],
  check: [
    "Which expression keeps 9 AM the next day in this example?",
    0,
    ["plusDays(1)", "It uses the local calendar."],
    ["plusHours(24)", "It reaches 10 AM after this transition."],
    ["plusMinutes(1440)", "That is also 24 elapsed hours."],
  ],
  body: `“Tomorrow at 9 AM” and “24 hours from now” often give the same answer. A daylight-saving transition separates them. First decide whether the requirement is a calendar rule or an elapsed duration.

## A meeting and a stopwatch

In New York, a class meets at 9 AM every day. A separate school backup must run exactly 24 hours after the last one. On the night of March 10, 2024, clocks jumped from 2 AM to 3 AM. Which job happens first the next morning?

~~~unpack
var tomorrow = start.plusDays(1);
tomorrow|New value|The original start time stays unchanged. Store the result of the calculation.
start|ZonedDateTime|A date and time with the rules of a particular region. Here it is March 9 at 9 AM in New York.
.plusDays(1)|Calendar operation|Advance the local date by one day. On this date the next 9 AM exists, so the clock still shows 9.
~~~

~~~sequence
Saturday|9 AM|Start both schedules together. One follows a calendar. The other counts elapsed hours.
Sunday|9 AM|Only 23 hours passed because the clock skipped an hour. The class meets at its usual time.
Sunday|10 AM|The stopwatch reaches 24 hours. start.plusHours(24) gives this later time.
~~~

## Choose the type from the requirement

LocalDate is a calendar date. LocalDateTime adds wall-clock time but no location. Instant marks one point on the timeline. ZonedDateTime connects a local representation with zone rules. A ZoneId such as America/New_York can change offset across the year.

Period measures calendar years, months and days. Duration counts seconds and smaller units. The java.time values are immutable. Assign the result of plusDays() or plusHours().

## Cross a spring transition

~~~java
import java.time.*;

public class Deadlines {
    public static void main(String[] args) throws Exception {
        var zone = ZoneId.of("America/New_York");
        var start = ZonedDateTime.of(2024, 3, 9, 9, 0, 0, 0, zone);
        var tomorrow = start.plusDays(1);
        var elapsed = start.plusHours(24);
        System.out.println(tomorrow.getHour());
        System.out.println(elapsed.getHour());
        System.out.println(Duration.between(start, tomorrow).toHours());
    }
}
~~~

~~~output
9
10
23
~~~

The clock jumps from 1:59 to 3:00 on Sunday in New York. Advancing one calendar day from Saturday 9 AM preserves the local appointment at 9 AM. That is the first 9.

The second calculation waits for 24 actual hours. At Sunday 9 AM only 23 have elapsed, so it continues to 10 AM. The last line asks \`Duration.between(start, tomorrow)\` how much time separates the two 9 AM meetings and confirms 23 hours.

Rerun with \`ZoneId.of("Asia/Kolkata")\` on these dates. The expected output becomes 9, 9 and 24. The Java methods have not changed. The time-zone rules used by the calculation have.

> Kal subah nau baje aur ab se chaubees ghante baad hamesha same time nahi hota. Zone ke rules check karo.

## Debug a test that fails at midnight

Inject a Clock and call \`LocalDate.now(clock)\`. In a test use Clock.fixed with a known instant and zone. Check the instant immediately before and after the intended day boundary. For recurring appointments store the intended local schedule and zone so future dates can use their actual rules.`,
};
