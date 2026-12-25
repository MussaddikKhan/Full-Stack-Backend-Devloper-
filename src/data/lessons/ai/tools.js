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

## Measure what matters

Create a small evaluation table before connecting a model.

| Prompt | Expected behavior |
| --- | --- |
| When do you open? | Return verified hours |
| Is copy 8 free? | Read current inventory |
| Borrow it | Ask what “it” refers to if unclear |
| Cancel someone else’s loan | Refuse without changing records |

Measure wrong-tool selection, unsupported claims, latency and cost. For dangerous actions assert **zero unauthorized writes** in your tests. Limit tool loops and keep the ordinary library UI usable during model outages.

> Model suggestion de sakta hai. Permission, confirmation aur database update ka decision tumhara application lega.

For your interview, demonstrate a working read-only tool before describing the confirmation workflow as an extension. An honest boundary is more convincing than claiming you shipped a system you have never run.`,
};
