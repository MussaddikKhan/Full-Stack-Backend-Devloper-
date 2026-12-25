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

## Attack your own design

At 18:00 A holds the slot. At 18:05 the hold expires. At 18:06 B takes it. At 18:07 A’s payment succeeds late. A check that only says state equals HELD will confirm B’s reservation using A’s payment. Matching the hold ID as well prevents that error. Route A’s charge to a refund or review path.

> Interviewer agar bole payment late aaya toh pehle timeline likho. Token kiska tha aur ab slot kiske paas hai, dono compare karo.

Repeat the exercise with a parking spot. The temporary booking becomes a ticket. Replace the payment deadline with the vehicle exit rule. Name one assumption that no longer transfers.`,
};
