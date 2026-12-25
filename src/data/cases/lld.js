export default [
  {
    id: "booking",
    title: "Design a chef booking service with temporary holds.",
    brief:
      "Customers browse chefs by city and reserve a dinner slot. Two users can choose the same chef while payment is processing.",
    clarify:
      "Are slots fixed length? How long can checkout hold a place? I’ll assume one chef per fixed slot and a five-minute hold.",
    design:
      "Chef identifies the cook. Slot(chefId, startsAt, state, holdUntil, version) controls availability. Booking(customer, slot, status) tracks one attempt. BookingService coordinates SlotRepository, Clock and PaymentGateway. Only Slot can change its reservation state.",
    flow: "GET /chefs shows availability. POST /holds claims one free or expired slot atomically and records a hold ID. Call payment outside that transaction. A verified payment event confirms only the matching, unexpired hold. A scheduled job releases expired holds using the same condition.",
    tradeoff:
      "A hold prevents two checkouts from succeeding but can temporarily block a real buyer. Rate-limit holds. A late successful charge for a lost slot goes to a refund or review workflow.",
    test: "Use a controllable clock. Race two holds, advance past expiry, claim again and replay the original payment event. Only the new owner can confirm. Verify duplicate callbacks do not create another booking.",
    followUp: "What changes for variable-length appointments?",
    reply:
      "A unique start time is insufficient. Check overlapping intervals under a shared per-chef lock or use a PostgreSQL range exclusion constraint on active bookings.",
  },
  {
    id: "parking",
    title: "Design a parking lot with multiple gates and fee rules.",
    brief:
      "Cars and bikes can enter at different gates. Rates can change while a vehicle is parked.",
    clarify:
      "Can a bike take a car space? Do new prices apply to existing tickets? I’ll assume compatible spaces only and a fixed price plan at entry.",
    design:
      "Spot owns occupancy. Ticket stores spot ID, vehicle, entry instant, plan version and state. AllocationPolicy selects candidates. FeePolicy calculates the price from elapsed time. ParkingService coordinates repositories, Clock and payments.",
    flow: "enter(vehicle) conditionally claims a compatible spot and opens a ticket in one transaction. exit(ticketId) computes a quote with the recorded plan. On payment confirmation record the receipt and mark paid. Free the spot when departure is recorded.",
    tradeoff:
      "Choosing the nearest spot can create a busy row at peak time. Partition candidate searches by gate or floor. Keep payment calls outside the allocation lock and recover pending exits after a restart.",
    test: "Simulate two gates competing for one spot. Test exact hour boundaries, a rate change, a failed payment and a repeated exit event. An occupied space must never have two open tickets.",
    followUp: "How would you introduce weekend pricing?",
    reply:
      "Implement another FeePolicy and register a versioned plan. Test it using a fixed Clock and the lot’s local time zone, without modifying gate logic.",
  },
];
