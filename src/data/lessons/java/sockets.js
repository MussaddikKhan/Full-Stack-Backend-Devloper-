export default {
  topic: "java",
  id: "sockets",
  name: "TCP sockets & message boundaries",
  title: "Why does the server keep waiting after I sent HELLO?",
  related: [],
  drills: [
    {
      id: "sockets-1",
      section: "TCP sockets & message boundaries",
      title:
        "Does a successful connect() mean the server processed my message?",
      answer:
        "It establishes the connection. The server application may not even have called accept() yet.",
      followUp: "How can a client confirm processing?",
      reply:
        "Define a response that acknowledges the specific request after the required work succeeds.",
    },
    {
      id: "sockets-2",
      section: "TCP sockets & message boundaries",
      title: "Why does the first request work but the second one hang?",
      answer:
        "The parser may have used end-of-stream as its only boundary. A persistent connection stays open between requests.",
      followUp: "What should change?",
      reply:
        "Use a delimiter with clear escaping rules or a validated length prefix for each message.",
      scenario: true,
    },
    {
      id: "sockets-3",
      section: "TCP sockets & message boundaries",
      title: "What is the difference between a read timeout and end-of-stream?",
      answer:
        "A timeout means the read waited too long. A byte read returning -1 means the peer finished sending and no bytes remain.",
      followUp: "Is an incomplete line a valid final message?",
      reply:
        "That depends on the protocol. This example requires the newline and rejects premature end-of-stream.",
    },
    {
      id: "sockets-4",
      section: "TCP sockets & message boundaries",
      title: "Can I use available() to find the complete message length?",
      answer:
        "It estimates how many bytes can be read without blocking now. Other bytes may arrive later.",
      followUp: "How do I read a fixed header?",
      reply:
        "Use an operation such as DataInputStream.readFully() and handle early EOF explicitly.",
    },
    {
      id: "sockets-5",
      section: "TCP sockets & message boundaries",
      title: "Why does local testing hide split messages?",
      answer:
        "Short writes on one machine often arrive together. Real timing and buffering can divide them differently.",
      followUp: "How would you test a decoder?",
      reply:
        "Feed one message a byte at a time, then feed two complete messages in one chunk. Both cases should produce the same logical records.",
      scenario: true,
    },
  ],
  check: [
    "HELLO has been flushed but the peer waits for a full line. What is missing in this protocol?",
    2,
    [
      "A second TCP connection",
      "The first connection can carry multiple messages.",
    ],
    ["A larger buffer", "The message fits already."],
    ["A newline", "The receiver needs the agreed boundary."],
  ],
  body: `Two Java programs connect successfully. One writes HELLO and waits for a reply. The other calls \`readLine()\` and stays silent. A network connection exists, so where is the missing message?

## Give the bytes a boundary

TCP provides an ordered stream of bytes. One call to \`write()\` need not produce one matching call to \`read()\`. A single read could contain half a message or parts of several. Your application needs a **framing rule**, an agreement about where a message ends.

Our rule is simple. Use UTF-8 text and end each message with a newline. \`BufferedReader.readLine()\` waits for a line ending or the end of the stream. A writer can flush every letter of HELLO and still leave that reader waiting for the newline.

~~~unpack
ServerSocket server = new ServerSocket(0, 1, host);
ServerSocket|Java class|A listening socket that accepts connections. Each accepted connection gets its own Socket.
server|Local variable|Use this listener to find the assigned port and accept the pending client.
new ServerSocket(0, 1, host)|Constructor|Ask the OS for a free port, request a small connection backlog and bind only to this computer.
~~~

## Follow the two ends of one connection

~~~sequence
Listen|Port chosen|The operating system chooses a free port. getLocalPort() tells the client which one to use.
Connect|Two endpoints|The client connects. The server calls accept() to obtain the other end of that connection.
Send|HELLO + LF|The sender finishes the line and flushes the buffer. The receiving side can now return HELLO from readLine().
~~~

> Sender ne paanch letters bhej diye. Receiver ko abhi bhi line khatam hone ka signal chahiye. \`flush()\` likhe hue bytes bhejta hai, khud se newline nahi jodta.

The listen backlog holds pending connections. It is not the number of messages that can travel on an established connection.

## Reproduce the missing newline on your machine

This demo uses one thread so you can follow every operation in order. The operating system accepts a connection into the listening queue before Java retrieves it. The first read deliberately times out because no code sends the delimiter until after that read.

~~~java
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

public class LineProtocol {
    static void readLine(InputStream in, ByteArrayOutputStream line) throws IOException {
        for (;;) {
            int b = in.read();
            if (b == -1) throw new EOFException("Incomplete line");
            if (b == '\\n') return;
            if (line.size() == 256) throw new IOException("Line too long");
            line.write(b);
        }
    }

    public static void main(String[] args) throws Exception {
        InetAddress host = InetAddress.getLoopbackAddress();
        try (ServerSocket server = new ServerSocket(0, 1, host);
             Socket client = new Socket()) {
            server.setSoTimeout(2000);
            client.connect(new InetSocketAddress(host, server.getLocalPort()), 2000);
            try (Socket peer = server.accept()) {
                peer.setSoTimeout(200);
                InputStream input = peer.getInputStream();
                OutputStream output = client.getOutputStream();
                output.write("HELLO".getBytes(StandardCharsets.UTF_8));
                output.flush();
                ByteArrayOutputStream line = new ByteArrayOutputStream();
                try {
                    readLine(input, line);
                } catch (SocketTimeoutException missing) {
                    System.out.println("Waiting for newline");
                }
                output.write('\\n');
                output.flush();
                peer.setSoTimeout(2000);
                readLine(input, line);
                System.out.println(line.toString(StandardCharsets.UTF_8));
            }
        }
    }
}
~~~

~~~output
Waiting for newline
HELLO
~~~

We store the bytes in our own buffer so a timeout cannot discard a partial line that a higher-level reader has already consumed. The helper stops at the newline, rejects overly long messages and treats an unexpected end as an error. In ordinary code with no need to resume a partial read, use a buffered reader with an explicit character set.

## Separate a missing boundary from a missing flush

1. If no bytes arrive, check that the sender actually wrote and flushed the buffered output. If the connection failed earlier, inspect the host and port before touching message parsing.
2. If five bytes arrive but reading a line never finishes, compare the sender's last byte with the receiver's framing rule. A flush moves buffered data along. It cannot invent a newline.
3. Put a limit on line length and total message time. A read timeout can apply to each individual wait. A peer sending a byte just before every timeout can still hold a connection for far too long.

For a binary message, agree on a length prefix, reject impossible lengths and read exactly that many bytes. TCP alone provides no confidentiality. For a real network service use an appropriate encrypted transport such as TLS.`,
};
