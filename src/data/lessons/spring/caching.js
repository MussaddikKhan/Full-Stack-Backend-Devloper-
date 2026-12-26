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
  body: `A search page asks for the same popular book a thousand times. You cache the answer and the number of database reads drops. Then a librarian corrects a spelling mistake. The database shows the new title while the homepage still shows the old one. The feature now has two paths to design, reading and change.

## Count calls to the expensive method

~~~java
@Cacheable("titles")
public String find(long id) {
    reads++;
    return "Book " + id;
}
~~~

The test enables caching and registers an in-memory cache manager. The caller holds a Spring proxy. For a single ordinary argument the default key is that argument. A request for ID 7 checks the titles cache for key 7. If a value exists the proxy can return it without executing the method body.

~~~sequence
First lookup|reads = 1|No entry exists for 7. The target runs and the successful result becomes available in the cache.
Second lookup|reads = 1|The same key hits the cache. The target counter does not change.
Evict and read|reads = 2|invalidate(7) removes the entry. The next lookup executes the target again.
~~~

## Select an operation by its effect

\`@Cacheable\` can skip a method. \`@CachePut\` runs the method and updates the cache using its returned value. \`@CacheEvict\` removes an entry. In the lab the invalidation method has an empty body because the proxy performs the eviction. Move the call into another method of the same target and the proxy may never see it.

> Sirf database mein title update hua hai. Purana answer cache mein abhi bhi rakha ho sakta hai. Write ke baad kaun sa key hatana hai, woh bhi design ka part hai.

## Check whether the key tells the whole story

Two campuses can both have a book numbered 7. A title can vary by language or membership. If the result varies by campus and locale, include those facts in the key or use separate caches. Cache only values safe to share under that key. A shared cache must never substitute for checking the caller's permission.

## Choose when stale information is acceptable

The lab cache is local to one process. Evicting one server's copy will not update another server's copy. A shared store such as Redis changes that trade-off and adds network latency and failure modes. Define a freshness target, expire entries deliberately and invalidate after successful commit. If eviction fails, decide whether a bounded stale window is acceptable. For a last-copy checkout always confirm availability in the database transaction.`,
};
