export default {
  topic: "java",
  id: "http-client",
  name: "HTTP with HttpClient",
  title: "Why did a failed HTTP request return normally?",
  related: [],
  drills: [
    {
      id: "http-client-1",
      section: "HTTP with HttpClient",
      title: "Does HttpClient.send() throw for every 500 response?",
      answer:
        "No. A received HTTP error can arrive as a normal HttpResponse. Check the status before reading the body as success data.",
      followUp: "When might there be no status at all?",
      reply:
        "A connection failure or timeout can prevent any complete response from reaching the client.",
    },
    {
      id: "http-client-2",
      section: "HTTP with HttpClient",
      title: "Why reuse an HttpClient instead of building one per request?",
      answer:
        "A client can manage reusable connections. Rebuilding it repeatedly can waste connection setup and resources.",
      followUp: "Should the request also be shared?",
      reply:
        "Build the appropriate request for its URI, headers and payload. Avoid accidentally carrying one user's details into another call.",
      scenario: true,
    },
    {
      id: "http-client-3",
      section: "HTTP with HttpClient",
      title: "How does sendAsync() change the calling code?",
      answer:
        "It returns a CompletableFuture. The caller can attach stages to inspect the status and decode the result later.",
      followUp: "Is an HTTP 404 an exceptional completion by default?",
      reply:
        "No. Check the response in the stage and deliberately map that status to your application outcome.",
    },
    {
      id: "http-client-4",
      section: "HTTP with HttpClient",
      title:
        "The service returned a 200 but parsing failed. What should I check?",
      answer:
        "Check the content type, character encoding and expected fields. A gateway can send an HTML page where the client expected structured order data.",
      followUp: "What can I log safely?",
      reply:
        "Record the status, request ID, timing and content type. Avoid credentials and sensitive response bodies.",
      scenario: true,
    },
    {
      id: "http-client-5",
      section: "HTTP with HttpClient",
      title: "Is ofString() suitable for a multi-gigabyte export?",
      answer:
        "It collects the body in memory. A large response can overwhelm the heap.",
      followUp: "How should I handle a large export?",
      reply:
        "Stream to a file or use an input stream with size limits and close it reliably. Handle partial output when a transfer fails.",
    },
  ],
  check: [
    "The loop prints 404 Unknown order. What succeeded?",
    0,
    [
      "The server returned an HTTP response",
      "send() can return a response with a failure status.",
    ],
    [
      "Order lookup found a valid order",
      "The application explicitly returned 404.",
    ],
    [
      "An automatic retry created order 8",
      "The client made a read request only.",
    ],
  ],
  body: `Your Java call returns a response, but the order was never found. A junior developer starts looking for a missing catch block. Check the status code first. A server can successfully deliver a message saying it could not find the order.

## Identify three different objects

An \`HttpClient\` manages sending requests and can reuse connections. An \`HttpRequest\` describes one call, including the URI, method and timeout. An \`HttpResponse\` holds the status, headers and a body of a type you choose.

~~~unpack
HttpResponse<String> reply = client.send(request, BodyHandlers.ofString());
HttpResponse<String>|Generic interface|The body handler will decode response bytes into a String.
client.send|Blocking method|The calling thread waits for this operation to finish or fail.
request, BodyHandlers.ofString()|Arguments|Supply what to send and how to consume the response body.
~~~

## Put each failure in the right place

~~~sequence
Connection|No server|A connection failure can throw an IOException. There may be no HTTP response to inspect.
HTTP|404|A server replied. Check statusCode() before treating the body as order data.
Business rule|200|The response was successful at the HTTP level. The decoded order must still match the requested ID and expected fields.
~~~

> Server ne jawab diya ki order nahi mila. Isliye \`send()\` ka kaam poora hua, aur \`statusCode()\` se pata chala ki order lookup fail hua.

A client connect timeout limits establishing a new connection. A request timeout limits the wait for a response for that request. Reusing an open connection may skip connection setup altogether. Streaming a body can require additional limits while reading it.

## Call a tiny server without an internet connection

The JDK includes a small HTTP server suitable for a local experiment. We bind it to the loopback address on a free port. One path exists and the other returns a useful error message.

~~~java
import java.net.*;
import java.net.http.*;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import com.sun.net.httpserver.HttpServer;

public class LocalOrders {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/orders/", exchange -> {
            boolean found = exchange.getRequestURI().getPath().equals("/orders/7");
            String text = found ? "Packed" : "Unknown order";
            byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(found ? 200 : 404, bytes.length);
            try (var out = exchange.getResponseBody()) {
                out.write(bytes);
            }
        });
        server.start();
        try {
            HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2)).build();
            String base = "http://127.0.0.1:" + server.getAddress().getPort();
            for (int id : new int[]{7, 8}) {
                HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(base + "/orders/" + id))
                    .timeout(Duration.ofSeconds(3)).GET().build();
                HttpResponse<String> reply = client.send(request, BodyHandlers.ofString());
                System.out.println(reply.statusCode() + " " + reply.body());
            }
        } finally {
            server.stop(0);
        }
    }
}
~~~

~~~output
200 Packed
404 Unknown order
~~~

The second \`send()\` returns normally. If you expected an exception, the second line is the surprise. In your service, map 404 to an absent order and only parse the success format after checking the status. Change 8 to 7 to get two successful responses using the same client.

## Decide whether another attempt helps

If order 8 does not exist, calling the same path ten times probably wastes resources. With 429, the server is asking you to slow down. Respect \`Retry-After\` when present and stop when the deadline is too close. With 503, a short, limited retry may help a read-only operation. Space retries apart and add a small random delay to avoid a simultaneous rush.

A payment request that times out is harder. The server might have committed the charge before the reply was lost. Use an agreed request key and check the payment status. Repeating a charge blindly can bill a customer twice.`,
};
