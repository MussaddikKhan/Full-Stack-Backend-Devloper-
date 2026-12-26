export default {
  id: "caching",
  topic: "spring",
  group: "Build & operate",
  name: "Spring Cache & invalidation",
  title: "Why does a renamed book still have its old title?",
  lab: "OperationsTest#cacheKey",
  drills: [
    {
      id: "caching-1",
      section: "Spring Cache & invalidation",
      title: "Why did the counter stop at one after two lookups?",
      answer:
        "The proxy answered the second request from the cached result for the same key. It did not invoke the target method.",
      followUp: "What would find(8) do next?",
      reply: "It uses another key and runs the method if that key is absent.",
    },
    {
      id: "caching-2",
      section: "Spring Cache & invalidation",
      title: "Why is eviction before commit risky?",
      answer:
        "A concurrent reader can repopulate the cache with old committed data while the write is still pending. The writer may also roll back.",
      followUp: "How can I improve it?",
      reply:
        "Schedule invalidation for a successful commit and design for a failed notification or a competing cache fill.",
      scenario: true,
    },
    {
      id: "caching-3",
      section: "Spring Cache & invalidation",
      title: "Can I put @Cacheable and @CachePut on the same method?",
      answer:
        "Usually keep them separate. One may skip execution on a hit while the other needs the method to execute and return an updated value. Combining them makes the contract difficult to reason about.",
      followUp: "How should an edit refresh the cached title?",
      reply:
        "After a confirmed write, evict the corresponding key or update it with the new result. Ensure reads and writes use exactly the same key shape.",
    },
  ],
  related: ["cacheproxy", "redis"],
  check: [
    "What is the next reads count after find(7), find(7), invalidate(7), find(7)?",
    1,
    ["One", "Eviction forced another lookup."],
    ["Two", "One miss, one hit and one miss after eviction."],
    ["Three", "The middle read is served from the cache."],
  ],
  body: `At 10:00 the homepage shows “Duen”. At 10:01 a librarian fixes the typo. At 10:02 the database says “Dune”, the edit screen says “Dune”, and the homepage still says “Duen”. All three screens belong to the same application. Who is reading the old title?

## Give the homepage a small notebook

If a thousand readers ask for book 7, we could look it up a thousand times. Or the first reader could pay for one database trip while the application remembers the result for the next reader. That remembered answer is a **cache entry**. The question we use to find it again is the **key**.

| Time | Action | Database for 7 | Remembered answer for 7 |
| --- | --- | --- | --- |
| 10:00 | First read, a cache miss | Duen | Duen |
| 10:01 | Edit writes only to the database | Dune | Duen |
| 10:02 | Read finds an entry, a cache hit | Dune | Duen |
| 10:03 | Remove the old entry | Dune | Empty |
| 10:04 | Next read loads the corrected title | Dune | Dune |

At 10:02 a breakpoint inside the lookup method might never fire. Remember the proxy at the print-room door? It can answer the caller before it reaches the method. The following simplified method increments a counter so that we can see when the body runs. Its placeholder title stands in for the database read.

## Count calls to the expensive method

~~~java
@Cacheable("titles")
public String find(long id) {
    reads++;
    return "Book " + id;
}
~~~

Assume caching is enabled and this application keeps its cache in memory. The caller holds a Spring proxy. For a single ordinary argument the default key is that argument. A request for ID 7 checks the titles cache for key 7. If a value exists the proxy can return it without executing the method body.

~~~sequence
First lookup|reads = 1|No entry exists for 7. The target runs and the successful result becomes available in the cache.
Second lookup|reads = 1|The same key hits the cache. The target counter does not change.
Evict and read|reads = 2|invalidate(7) removes the entry. The next lookup executes the target again.
~~~

## Three annotations, three different jobs

Suppose ID 7 is already cached as Duen. The newly corrected spelling is Dune.

| Call | Does the method body run? | What should remain under key 7? |
| --- | --- | --- |
| A cached read with \`@Cacheable\` | No, the old key is present | Duen |
| A successful rename returning the new title with \`@CachePut\` | Yes | Dune |
| A successful invalidation with \`@CacheEvict\` | Yes | No entry until a later read |

Read each row as a separate choice, starting with the same cached typo and the same key. A rename method that returns only a success flag would put a boolean where a reader expects a title. In that design evicting the old value is often clearer.

\`@Cacheable\` can skip a method. \`@CachePut\` runs the method and updates the cache using its returned value. \`@CacheEvict\` removes an entry. An invalidation method can have an empty body because the proxy performs the eviction. Move the call into another method of the same target and the proxy may never see it.

> Sirf database mein title update hua hai. Purana answer cache mein abhi bhi rakha ho sakta hai. Write ke baad kaun sa key hatana hai, woh bhi design ka part hai.

## Check whether the key tells the whole story

Two campuses can both have a book numbered 7. A title can vary by language or membership. If the result varies by campus and locale, include those facts in the key or use separate caches. Cache only values safe to share under that key. A shared cache must never substitute for checking the caller's permission.

## Why does the typo come back after we clear it?

A less obvious bug takes three steps. A slow request starts reading the old title. The librarian commits the correction and removes the old cache entry. The slow request finishes last and puts its old answer into the now empty cache.

A successful eviction only tells us what was removed at that instant. A stale read can still arrive afterwards. For a public title a short expiry might be enough. For stricter requirements, keep a revision with the value and prevent older revisions replacing newer ones, or read the authoritative source directly. A version check needs to be enforced where concurrent writers actually update the entry.

The same reasoning explains why we avoid caching “Asha may borrow this last copy” as the final permission. That decision depends on another person's actions right up to the moment of checkout.

## Choose when stale information is acceptable

Here the cache lives inside one running process. Evicting one server's copy will not update another server's copy. A shared store such as Redis changes that trade-off and adds network latency and failure modes. Define a freshness target, expire entries deliberately and invalidate after successful commit. If eviction fails, decide whether a bounded stale window is acceptable. For a last-copy checkout always confirm availability in the database transaction.

A small calculation helps decide whether caching is worthwhile. With 1,000 requests and 950 hits, 50 requests still reach the database if each miss needs one read. If those 50 misses happen at the same instant when one popular entry expires, the peak load may still hurt. Look at bursts of misses alongside the average hit rate.`,
};
