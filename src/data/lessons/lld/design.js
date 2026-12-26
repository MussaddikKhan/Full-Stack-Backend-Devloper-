export default {
  topic: "lld",
  id: "design",
  name: "Service design rounds",
  title: "Design a booking service on a whiteboard",
  related: [
    "booking",
    "parking",
    "stockreserve",
    "atm",
    "elevator",
    "logger",
    "shortlink",
    "ratelld",
  ],
  drills: [
    {
      id: "design-1",
      section: "Service design rounds",
      scenario: true,
      title:
        "Does a unique chef and start time prevent two overlapping bookings?",
      answer:
        "Only if the system uses fixed non-overlapping slots. Variable times can overlap despite different start times.",
      followUp: "How do you enforce a variable-duration rule?",
      reply:
        "Use a database range exclusion constraint or coordinate overlap checks with a shared lock for that chef. Define whether adjacent intervals are allowed.",
    },
    {
      id: "design-2",
      section: "Service design rounds",
      title: "How would you make the five-minute hold test deterministic?",
      answer:
        "Use a controllable time source. Assert behavior just before expiry, at the boundary and immediately after it. Create a second hold and replay the old callback.",
      followUp: "What else needs a real database test?",
      reply:
        "Two independent claims for the same slot. Ensure exactly one gets the hold and the rejected attempt cannot charge.",
    },
  ],
  body: `Two people try to reserve the same chef for Saturday evening. One payment takes a minute. The other user should not be charged for a slot that someone else already holds. This is a chance to demonstrate how to move from a vague request to a testable design.

## Replay a late payment

At 7 PM Mira starts checkout for a chef. We hold the slot for five minutes. She pays, but the payment notification is delayed. At 7:06 Ali gets a new hold. At 7:07 the old payment notification arrives. The slot still says “held”. Is it safe to confirm?

~~~sequence
7:00|Hold M|Save Mira’s hold ID and expiry. Her payment attempt points to that particular hold.
7:06|Hold A|Mira’s hold has expired. Ali now holds the slot under a different ID. The status word alone still says held.
7:07|M arrives|The old notification refers to M. It must not confirm A or take Ali’s slot. Record the late payment and start reconciliation or a refund.
~~~

The bug appears only when we care **which** hold is active. A boolean cannot answer that. A useful interview design includes a check on the hold ID, its expiry and its current state in the same database update.

## Define the rule first

Ask whether a booking has a fixed duration. Assume one chef and one fixed dinner slot, a five-minute checkout hold and payment through an external provider. The key rule is **at most one confirmed booking per chef and slot**. The second rule is that an expired customer cannot overwrite the new owner.

Represent a slot by chef ID and start instant. Store the display zone separately for local time. A Booking holds its own ID, customer, slot, expiry and status. Keep the identity of the current hold on the slot itself. A boolean occupied field cannot distinguish an old callback from the current hold.

## Draw the states

| Current state | Event | Next state |
| --- | --- | --- |
| FREE | Successful claim | HELD |
| HELD | Payment confirmed before expiry | CONFIRMED |
| HELD | Deadline passed | FREE |
| CONFIRMED | Approved cancellation | FREE, with cancellation history |

**HoldService** owns acquisition. **SlotRepository** performs the atomic change. **PaymentGateway** accepts a request with a stable ID. **BookingService** validates confirmation against the current hold. Use an injectable Clock so tests can advance time deliberately.

## Walk one request

~~~sql
UPDATE slots
SET state = 'HELD', hold_id = :hold, expires_at = :deadline
WHERE chef_id = :chef AND starts_at = :start
  AND (state = 'FREE'
       OR (state = 'HELD' AND expires_at <= :now));
~~~

The slot row already exists and has a unique chef and start time. Use an authoritative time source. One updated row grants the hold. In the same transaction record its booking attempt and any expiry transition needed for previous history. Return a conflict when no row qualifies.

Commit before asking the provider for money. Holding a database lock during a network request can stall unrelated work and consume connections. A verified payment event can confirm only the matching, unexpired hold. Store the event ID so repeated callbacks are safe.

## What should the late callback actually update?

Return to Mira’s late payment. Her hold was M, Ali’s is A. A check that tests only “held” can confirm the wrong person. Include the identity of the hold, the state and the time in one conditional change. This sketch assumes the slot row stores the current hold.

~~~sql
UPDATE chef_slot
SET status = 'CONFIRMED'
WHERE chef_id = :chef AND starts_at = :slot
  AND status = 'HELD' AND hold_id = :hold
  AND expires_at > :now;
~~~

The names beginning with a colon are parameters supplied by the service. Mira’s callback supplies M. The row now holds A. No row changes. Before refunding, look up the payment event. An already processed success can also produce zero updates when a provider repeats a callback. Return the existing outcome for a duplicate. For an actual late charge without a valid booking, record a refund or review request.

Test the instant exactly equal to the expiry time. This rule treats the hold as expired at that instant. Consistency between the confirmation and takeover rules prevents two users owning the boundary.

Now apply the idea to parking. A ticket can identify the current stay just as a hold identifies a checkout. But a car still in a space does not disappear when a payment timer expires. That assumption changes the release rule.`,
};
