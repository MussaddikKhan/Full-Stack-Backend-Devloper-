export default {
  topic: "ai",
  id: "chat",
  name: "Spring AI & ChatClient",
  title: "Build a controlled chat request",
  related: [
    "client",
    "structured",
    "advisor",
    "memory",
    "streaming",
    "cost",
    "botcache",
    "redact",
    "modeltest",
  ],
  drills: [
    {
      id: "chat-1",
      section: "Spring AI & ChatClient",
      title:
        "What is the difference between a system instruction and an advisor?",
      answer:
        "A system instruction is text supplied to the model. An advisor is application code that can modify or observe requests and responses, for example to add relevant history.",
      followUp: "Can an advisor replace access control?",
      reply:
        "It may participate in enforcing policy, but data access and sensitive operations must independently verify the caller and scope.",
    },
    {
      id: "chat-2",
      section: "Spring AI & ChatClient",
      scenario: true,
      title:
        "A model returns a JSON object with the wrong category. Should the request be retried forever?",
      answer:
        "No. Use a limited correction attempt if justified, then handle it as unclassified. Repeated calls cost time and money.",
      followUp: "What should you monitor?",
      reply:
        "Schema failures, unknown categories, human overrides and error rates by model and prompt version.",
    },
  ],
  body: `You already know what a service class does. It receives input, calls a dependency and returns a result. Treat a model as a remote dependency with unpredictable latency and imperfect output. Spring AI supplies Java interfaces for that interaction.

## Translate one Java line into a conversation

A librarian supplies a rule saying “Course texts are issued for seven days”. We want a student to hear “Return your course book within a week”. First follow where the original sentence enters the application and where the answer comes back.

~~~unpack
return chat.prompt().user(rule).call().content();
chat.prompt()|Request builder|Start a new request using the configured ChatClient. The default instructions tell the model what kind of answer we want.
.user(rule)|Input|Add the librarian’s sentence as user content. At this point the application is still preparing the request.
.call().content()|Response|Ask for a single reply and obtain its text. This can wait on a remote service, fail or return text that needs checking.
~~~

Imagine the model replies “fourteen days”. The Java call can succeed even though the answer is wrong. For an exact due date, calculate it with your own code from the official rule. Use the model for the wording and test that it preserves the meaning.

## Trace one call

The following excerpt targets Spring AI 1.0 with a configured model starter, provider credentials supplied outside the code and an injectable ChatClient.Builder. It illustrates the service layer. It does not run without a configured model.

~~~java
@Service
class StudyCoach {
    private final ChatClient chat;

    StudyCoach(ChatClient.Builder builder) {
        chat = builder.defaultSystem(
            "Explain the supplied library rule in plain language. " +
            "If the rule is missing, say so."
        ).build();
    }

    String explain(String rule) {
        return chat.prompt().user(rule).call().content();
    }
}
~~~

The constructor creates a reusable client with default instructions. The method starts a request, adds the text and requests the final response content. A lower-level ChatModel represents an operation against a chat model. ChatClient provides a convenient API above it for instructions, advisors and response conversion.

If the rule comes from an untrusted document, the instruction alone is insufficient protection. This service should have no ability to modify records. Separating a harmless explanation feature from privileged actions limits the damage of a bad result.

## When software consumes the response

Free text is fine for a human reader. For a ticket router we want a small structured result.

~~~java
record Suggestion(String category, String summary) {}

Suggestion suggestion = chat.prompt()
    .system("Choose BOOKS, PAYMENTS or OTHER.")
    .user(message)
    .call()
    .entity(Suggestion.class);
~~~

A converter can fail on malformed output. Even well-formed output may contain an unknown category or an incorrect summary. Validate required fields, check against an allowlist and send uncertain cases for review. Do not let arbitrary text pick a database table or privileged method.

## Conversation memory and advisors

A user first asks about a book and then says “when is it due?” The second question needs context. An advisor can add earlier messages around the model call. Use an authenticated, authorized conversation ID for the correct user. Keep a bounded history and make deletion rules explicit. A global shared list of messages would recreate the shared-state bug from Spring singletons.

Streaming can show partial text earlier. It also makes it harder to check the full answer before display. Choose buffering when a complete validation must succeed before a user sees the advice.

> JSON parse ho gaya toh format sahi hai. Category sach mein correct hai ya nahi, uske liye alag test chahiye.

## Separate a Java bug from a bad model answer

Suppose the screen is blank. Was the provider unavailable, did it return empty text, or did our controller discard a good result? Start with a controllable replacement for the remote call. The following Java fragment needs no API key.

~~~java
interface Coach {
    String explain(String text);
}

static String display(Coach coach, String rule) {
    String reply = coach.explain(rule);
    if (reply == null || reply.isBlank()) {
        return "No explanation available";
    }
    return reply.strip();
}
~~~

Inside a test method, call \`display(text -> "  Seven days  ", "Loan rule")\`. The lambda supplies a known reply. The screen should receive “Seven days” without padding. Next pass \`text -> " "\`. The fallback should appear. A provider timeout can throw instead of returning a String. Simulate that failure separately and map it at the service boundary.

Now try \`text -> "Fourteen days"\` for a verified seven-day rule. The method accepts that fluent sentence. This test explains the boundary. A Java test can prove you handle missing output. You still need evidence-based checks for whether the answer is true.`,
};
