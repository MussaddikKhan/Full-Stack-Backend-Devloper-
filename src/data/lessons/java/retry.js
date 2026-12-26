export default {
  topic: "java",
  id: "retry",
  name: "Payment retries & timeouts",
  title: "The bank charged ₹100 but the reply never arrived. Now what?",
  related: [],
  drills: [
    {
      id: "retry-1",
      section: "Payment retries & timeouts",
      title:
        "Two customers bought the same item for ₹100. Can we deduplicate by amount?",
      answer:
        "No. Both payments can be legitimate. Identify the intended operation within its customer or merchant scope.",
      followUp:
        "Should two clicks on the same pending checkout use separate IDs?",
      reply:
        "No. Reuse its existing operation key until you have a final outcome or the user deliberately creates a new purchase.",
      scenario: true,
    },
    {
      id: "retry-2",
      section: "Payment retries & timeouts",
      title: "Why store the response along with the key?",
      answer:
        "The caller needs a useful answer after a lost reply. Replaying a stored successful receipt tells it which payment finished.",
      followUp: "What if the first attempt is still running?",
      reply:
        "Represent that state explicitly. Return a pending status or wait within a bounded deadline instead of initiating another charge.",
    },
    {
      id: "retry-3",
      section: "Payment retries & timeouts",
      title: "How can a crash after the bank charged be repaired?",
      answer:
        "Persist the original intent and provider key before sending. Reconcile pending payments with the provider after recovery, then record the result locally.",
      followUp: "Does a local database rollback undo the bank call?",
      reply:
        "No. The bank committed independently. A refund is a separate business operation if one is necessary.",
      scenario: true,
    },
    {
      id: "retry-4",
      section: "Payment retries & timeouts",
      title: "What does synchronized protect in this demonstration?",
      answer:
        "The lookup, update and receipt storage happen under one object's monitor. Two threads using that object cannot both pass an empty lookup at once.",
      followUp: "Would a concurrent map alone protect total too?",
      reply:
        "No. Thread safety of individual map operations does not make the separate balance update one atomic transaction.",
    },
    {
      id: "retry-5",
      section: "Payment retries & timeouts",
      title: "How long should a payment key be kept?",
      answer:
        "Choose a documented retention period covering retries, delayed delivery and reconciliation needs. Agree on the provider's retention window too.",
      followUp: "What happens after expiry?",
      reply:
        "An old request can appear new. Reject expired operations or reconcile by a durable business reference before charging.",
      scenario: true,
    },
  ],
  check: [
    "A timeout occurs after the provider stores receipt R1 for P7. What retrieves R1 in this example?",
    2,
    ["Retry ₹100 using P8", "A different key creates a second charge."],
    [
      "Retry ₹150 using P7",
      "The amount has changed, so the request conflicts.",
    ],
    [
      "Retry ₹100 using P7",
      "The existing match returns R1 before the total changes.",
    ],
  ],
  body: `You click Pay once. The balance falls by ₹100, the network drops the response and the screen says “Try again”. The hard part is deciding whether another attempt means **finish this payment** or **make a new payment**. The server needs a reliable way to tell those apart.

## Separate a missing reply from a missing payment

A timeout describes what the caller observed before its deadline. It cannot tell you which line the server reached. A request might still be in transit, the server might have rejected it, or the server might have finished successfully.

~~~sequence
Attempt 1|Key P7|The checkout chooses a stable ID for this intended payment and submits ₹100.
Reply lost|₹100 charged|The bank records a successful charge and its receipt. The caller receives no confirmation.
Attempt 2|Key P7|The same key and amount retrieve the original receipt. Using a fresh ID here could create a second charge.
~~~

> Payment ka reply nahi aaya. Isse bas itna pata hai ki tumhe confirmation nahi mila. Paise kate ya nahi, ye purani payment ID se check karo.

This is the purpose of an **idempotency key**. Repeating the same operation has the same intended effect. A new purchase, even for the same amount, gets a new key.

## Decide what belongs in the stored result

~~~unpack
Receipt saved = payments.get(key);
Receipt|Record class|Keep both the requested amount and the receipt ID. A reused key must match the original request.
saved|Local variable|If a record exists, the earlier request succeeded in this simulation.
payments.get(key)|Map lookup|Find the result for this one operation. Looking up by amount could mix two different purchases.
~~~

For real money include the customer or merchant scope, currency and all fields that define the operation. Check the caller's identity before returning a previous result. A predictable request ID is never permission to read someone else's payment.

## Drop the reply on purpose

The simulated bank stores the result **before** raising a timeout. That exact ordering is the test. We run the same failure twice, first changing the key on retry and then keeping it.

~~~java
import java.net.SocketTimeoutException;
import java.util.*;

public class LostReceipt {
    record Receipt(int amount, String id) {}
    private final Map<String, Receipt> payments = new HashMap<>();
    private int total;

    synchronized Receipt charge(String key, int amount, boolean loseReply)
            throws SocketTimeoutException {
        Receipt saved = payments.get(key);
        if (saved != null) {
            if (saved.amount() != amount) throw new IllegalArgumentException("Conflict");
            return saved;
        }
        Receipt result = new Receipt(amount, "R" + (payments.size() + 1));
        total = Math.addExact(total, amount);
        payments.put(key, result);
        if (loseReply) throw new SocketTimeoutException("Reply lost");
        return result;
    }

    static void checkout(String retryKey) throws Exception {
        LostReceipt bank = new LostReceipt();
        try {
            bank.charge("P7", 100, true);
        } catch (SocketTimeoutException unknown) {
            Receipt receipt = bank.charge(retryKey, 100, false);
            System.out.println(receipt.id() + " total " + bank.total);
        }
    }

    public static void main(String[] args) throws Exception {
        checkout("P8");
        checkout("P7");
    }
}
~~~

~~~output
R2 total 200
R1 total 100
~~~

Each \`checkout()\` starts with an empty bank. In the first run P8 has never been seen, so it creates receipt R2 and another ₹100 charge. In the second run P7 finds R1 and returns before touching the total. Change the retry amount to 150 using P7. You should get a conflict, because changing the request and reusing the key is a caller error.

Compare each retry below. Every choice starts from the same lost reply.

~~~retry
~~~

## Turn the demonstration into a service design

A synchronized method covers calls to this one object. A restart loses the map and another server has its own copy. For a local ledger, enforce a database uniqueness rule on the scoped key and commit the ledger effect and receipt together. Concurrent requests must converge on one stored outcome.

An external bank is outside that local transaction. Save the intent first, forward a stable key supported by the provider, then record the confirmed result. After a timeout keep the payment pending while checking provider status. If neither provider lookup nor safe retries are available, reconcile the uncertain payment before issuing another charge.

Use a limited number of attempts within an overall deadline. For transient load problems, increase the wait between attempts and add a small random delay so many callers do not return together. A delay by itself cannot prevent a duplicate charge.`,
};
