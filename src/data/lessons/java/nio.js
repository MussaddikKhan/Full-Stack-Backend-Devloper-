export default {
  topic: "java",
  id: "nio",
  name: "NIO buffers & channels",
  title: "Why a buffer looks empty after a write",
  related: [],
  drills: [
    {
      id: "nio-1",
      section: "NIO buffers & channels",
      title: "How do clear and compact differ?",
      answer:
        "Clear resets the buffer for reuse and discards the previous readable range logically. Compact preserves unread bytes at the front.",
      followUp: "Does clear erase the bytes?",
      reply:
        "No. It changes position and limit without promising to overwrite contents.",
    },
    {
      id: "nio-2",
      section: "NIO buffers & channels",
      title: "Why can put throw BufferOverflowException?",
      answer:
        "The current remaining space cannot hold the requested bytes. Inspect the limit, which may still reflect a previous read phase.",
      followUp: "How do I recover?",
      reply:
        "Consume or flush complete data before reusing storage. Grow only with an explicit size limit.",
      scenario: true,
    },
    {
      id: "nio-3",
      section: "NIO buffers & channels",
      title: "Is NIO automatically non-blocking?",
      answer:
        "No. FileChannel operations commonly block. Selectable channels can support non-blocking modes with a Selector.",
      followUp: "What does a selector indicate?",
      reply:
        "Readiness for registered operations, not completion of a whole application message.",
    },
    {
      id: "nio-4",
      section: "NIO buffers & channels",
      title: "When might a direct buffer help?",
      answer:
        "It can reduce copying for some native I/O workloads, particularly large reused buffers.",
      followUp: "What cost should I watch?",
      reply:
        "Allocation and native memory pressure. Direct storage still contributes to process memory.",
    },
  ],
  check: [
    "After three puts into a new eight-slot buffer, what does flip set?",
    0,
    ["Position 0 and limit 3", "The written range becomes readable."],
    ["Position 3 and limit 8", "That was the state before flip."],
    [
      "Position 0 and limit 8",
      "That resembles clear and includes unwritten slots.",
    ],
  ],
  body: `A file reader reports that it loaded three bytes. Your parser starts at the fourth slot and reads zeros. The bytes are there. The cursor still points to the next write position.

## Why reading starts in the wrong place

Write A, B and C into an eight-slot buffer, one byte each. The cursor moves forward after every write. It now points to slot 3, the first empty slot. Calling \`data.get()\` right there would read the wrong part of the buffer.

~~~unpack
ByteBuffer data = ByteBuffer.allocate(8);
ByteBuffer|Class|A block of bytes with a position for the next operation and a limit marking where to stop.
data|Variable|The same object will first receive bytes and then supply them to the reader.
ByteBuffer.allocate(8)|Static method|Create space for eight bytes. Position starts at zero and the initial limit is eight.
~~~

~~~sequence
Write ABC|Position 3|The bytes are in slots 0, 1 and 2. We want to read those three slots from the beginning.
flip()|Limit 3|data.flip() moves the old position into the limit and sets position to zero. data.get() now reads A.
compact()|Keep BC|After reading A, data.compact() moves unread B and C to the front. Position becomes 2 so you can append D safely.
~~~

## Draw three numbers

Capacity is the total number of slots. Position is the next index to access. Limit is the first index outside the current operation’s range. A fresh buffer of capacity eight has position zero and limit eight. Writing three bytes advances position to three.

A channel moves bytes between a source or destination and a buffer. A read from a channel writes into the buffer. A later get reads from that buffer. The change in direction is easy to miss.

## Flip before reading

~~~java
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;

public class BufferSteps {
    public static void main(String[] args) throws Exception {
        ByteBuffer data = ByteBuffer.allocate(8);
        data.put("ABC".getBytes(StandardCharsets.UTF_8));
        System.out.println(data.position());
        data.flip();
        System.out.println(data.remaining());
        System.out.println((char) data.get());
        data.compact();
        System.out.println(data.position());
        data.put((byte) 'D');
        data.flip();
        System.out.println(StandardCharsets.UTF_8.decode(data));
    }
}
~~~

~~~output
3
3
A
2
BCD
~~~

Track the cursor separately from the bytes. The two printed threes describe different things.

| Operation | Position | Limit | Meaning |
| --- | --- | --- | --- |
| Write ABC | 3 | 8 | The next write goes into slot 3 |
| \`data.flip()\` | 0 | 3 | There are three readable bytes |
| \`data.get()\` | 1 | 3 | We consumed A |
| \`data.compact()\` | 2 | 8 | B and C moved to slots 0 and 1 |
| Write D and flip | 0 | 3 | We can read BCD |

If you used \`clear()\` after reading A, the next write would start at zero and you would lose track of B and C. When a network message is split across reads, those two bytes might be the start of the next message. Preserve them.

> Buffer mein likhte waqt position aage gayi. Padhne se pehle flip karo, taaki position shuru par aaye aur limit likhe hue data tak rahe.

## Debug partial reads

Remove the first flip. Remaining now reports unused capacity. A read might return an unwritten zero or throw BufferUnderflowException when there is no space. Log position, limit and remaining at each boundary.

A single channel read or write need not transfer a complete message. Preserve partial input and loop according to the channel’s blocking mode. For UTF-8, a multi-byte character can span chunks. Decode with a stateful CharsetDecoder or a Reader instead of treating each chunk as complete text.`,
};
