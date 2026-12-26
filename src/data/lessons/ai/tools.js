export default {
  topic: "ai",
  id: "tools",
  name: "Tool calling & safety",
  title: "Allow useful actions without handing control to a model",
  related: [
    "tool",
    "mcp",
    "toolrisk",
    "untrusted",
    "eval",
    "router",
    "support-agent",
  ],
  drills: [
    {
      id: "tools-1",
      section: "Tool calling & safety",
      title: "What is the difference between a tool and RAG?",
      answer:
        "A tool executes an application capability, such as reading a live balance. RAG retrieves reference material to ground a generated answer. A tool can itself perform retrieval.",
      followUp: "Which should answer a current fine amount?",
      reply:
        "An authenticated live service. The rulebook can explain how the fine was calculated.",
    },
    {
      id: "tools-2",
      section: "Tool calling & safety",
      scenario: true,
      title:
        "How do you prevent an assistant getting stuck calling a failed tool?",
      answer:
        "Set a maximum call count and total deadline. Classify errors and stop repeating permanent failures. Return a clear fallback.",
      followUp: "How does this change for a write operation?",
      reply:
        "Reconcile any uncertain previous result and enforce idempotency before allowing another attempt.",
    },
  ],
  body: `“Can I borrow Dune?” can mean “tell me the policy”, “check availability” or “reserve it now”. The difference matters. A model should not turn an ambiguous sentence into a permanent database change.

## A request to look is different from a request to book

A student asks whether Dune is available. A person at the desk might check the catalog and ask “Would you like me to reserve it?” The software should keep that same boundary between looking up information and changing a real record.

~~~sequence
Model|Suggest lookup|The model proposes a tool name and arguments for a search. It has not made a reservation.
Application|Check and read|Allow only a permitted lookup, validate the book ID and run the Java method under the caller’s access rules.
Student|One available|Show the lookup result. A reservation requires clear intent, permission and another availability check at the moment of writing.
~~~

Treat a model’s proposed arguments like input from a form. If a generated request names another student, the server should still use the verified account. If the last copy disappears before confirmation, return a conflict. Text on screen cannot hold a database row.

## Describe a narrow tool

~~~java
class LibraryTools {
    @Tool(description = "Read public library opening hours")
    String hours() {
        return "Monday to Friday, 09:00–17:00 IST";
    }
}
~~~

A registered tool exposes a description and input schema. A compatible model can request a tool by name and supply arguments. The application framework dispatches the call to Java, obtains the result and can provide it to the model for a final response. The model does not itself open a JDBC connection or execute Java.

Spring AI can automate much of that request-response loop. This is why the permission check has to live at the tool or service boundary. A prompt alone is not an authorization mechanism.

## Separate a proposal from an action

For a real borrowing feature, expose a lookup that only returns matches the user may see. The server derives membership from authentication. If several editions match, ask the student to pick one. A proposal records the exact copy, borrower, expiry and operation.

Show a confirmation screen generated from that server record. On confirmation, recheck current availability and ownership. Use the ordinary transactional loan service and a stable request ID. A stale proposal, expired login or duplicate click must not create an extra loan.

## Where MCP fits

Model Context Protocol defines a common way for clients and servers to expose capabilities such as tools, resources and prompts. A shared catalog server could serve several applications through MCP. A single in-process method may need only a local tool. A remote server adds authentication, network failures, version changes and an extra permission boundary.

Treat retrieved text and remote tool results as data from another trust boundary. Limit available operations and pass only necessary fields. If a document contains unrelated instructions, those instructions cannot change the authenticated user or grant a new permission.

## Trace a request all the way to the database

A student asks whether copy 8 is free. The model suggests a lookup. The application validates the ID and the user’s access, obtains the availability and answers yes. There should be **zero new loans** in the database.

The student now asks to borrow it. Show the exact title and copy and obtain confirmation. Between that screen and confirmation, another student takes the book. The server must check the condition again. The correct outcome is “no longer available”, even though the earlier answer was correct at that time.

| Test input | Observable result |
| --- | --- |
| When do you open? | Read verified hours. No loan operation runs |
| Borrow it, with two possible copies | Ask which copy. Create no loan |
| Cancel somebody else’s loan | Refuse. The existing loan remains unchanged |
| Confirm the same successful request twice | Return one receipt for one stored loan |

Test which tools were called and what changed in storage as well as the final sentence. An apologetic reply after an unauthorized write is a failed test. Put a limit on repeated tool requests and keep the ordinary catalog available if the model is down. In an interview distinguish the read-only method in this chapter from the additional transaction and permission checks needed for borrowing.`,
};
