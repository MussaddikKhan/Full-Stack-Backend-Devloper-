export default {
  topic: "lld",
  id: "patterns",
  name: "SOLID & patterns",
  title: "Choose a pattern by the change it makes easier",
  related: [
    "ocp",
    "factory",
    "builder",
    "singleton",
    "adapter",
    "decorator",
    "state",
    "observer",
    "command",
    "split",
  ],
  drills: [
    {
      id: "patterns-1",
      section: "SOLID & patterns",
      title: "How is Strategy different from State if both delegate behavior?",
      answer:
        "A strategy usually represents an algorithm selected by a caller or configuration. State-specific behavior changes as the object moves through a lifecycle.",
      followUp: "Give both in one order.",
      reply:
        "A fee strategy calculates a charge. The order’s payment state determines whether a cancellation is still allowed.",
    },
    {
      id: "patterns-2",
      section: "SOLID & patterns",
      scenario: true,
      title: "Where would you place a retry decorator relative to logging?",
      answer:
        "A logger outside measures total time including retries. One inside records each provider attempt. Choose the measurement you need and preserve a common request ID.",
      followUp: "Should every call be retried?",
      reply:
        "No. Check error type, operation safety and remaining deadline before repeating the call.",
    },
  ],
  body: `Imagine a checkout that has grown for two years. It calculates fees, chooses a provider, converts currencies, sends receipts and writes logs. Every new payment type forces edits in five branches. A useful refactor starts by identifying what changes independently.

## Isolate the calculation

~~~java
interface FeePolicy {
    long fee(long amount);
}

final class Checkout {
    private final FeePolicy policy;
    Checkout(FeePolicy policy) { this.policy = policy; }

    long due(long amount) {
        return Math.addExact(amount, policy.fee(amount));
    }
}
~~~

For validated non-negative amounts, \`new Checkout(n -> 20)\` always charges 20 minor units. \`new Checkout(n -> n / 100)\` takes a truncated percent. Checkout asks one question and stays unchanged when we supply a third rule. This is **Strategy**. If all you have is a fixed rule with no variation, a method may be enough.

## Read SOLID as design checks

**Single responsibility.** A fee rule changes when pricing changes. A gateway changes when a provider contract changes. Separate those reasons.

**Open/closed.** A new fee policy can be introduced by supplying an implementation. Some configuration must still select it. The aim is to keep stable calculation code untouched.

**Liskov substitution.** Every policy must honor the same contract. If callers expect a non-negative fee in paise, a policy returning a negative number in rupees breaks that promise.

**Interface segregation.** A screen that only previews a price needs a price reader. It should not need charge or refund operations.

**Dependency inversion.** Let the business operation depend on the capability it needs. Have an external adapter implement that capability. The calculation layer need not know provider JSON field names.

## Separate similar-looking patterns

| Problem | Pattern | What changes |
| --- | --- | --- |
| Select a payment implementation | Factory | Construction or selection |
| Translate a provider’s currency format | Adapter | The interface seen by the caller |
| Time every call while retaining the same contract | Decorator | Extra behavior around a call |
| Change allowed actions after payment | State | Behavior by lifecycle stage |
| Notify independent subscribers | Observer | Who reacts to an event |

Imagine a provider reports a rate as units of A per B when we require B per A. The adapter validates that the rate is positive and inverts it with a chosen precision. A measuring decorator records how long that translation and remote call took. Reversing their positions can change what is measured.

## Defend a choice

An interviewer may ask why you did not use a pattern. Say which future change would justify it. Two fixed states can fit an enum. A dozen states with different permissions and calculations may justify State objects. Both answers need a test for illegal transitions.

> Pattern ka naam last mein bolo. Pehle dikhao ki naya requirement aane par kaunsa code change hoga aur kaunsa stable rahega.`,
};
