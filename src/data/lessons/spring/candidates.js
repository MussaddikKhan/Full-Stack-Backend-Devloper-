export default {
  id: "candidates",
  topic: "spring",
  group: "Spring Core",
  name: "Qualifiers & ambiguity",
  title: "Two catalogs match. Which one will the desk receive?",
  lab: "CoreTest#choosingACatalog",
  drills: [
    {
      id: "candidates-1",
      section: "Qualifiers & ambiguity",
      title: "Do I need @Autowired on a class with one constructor?",
      answer:
        "For a Spring-managed class with one constructor, Spring can use that constructor without the annotation.",
      followUp: "What about a plain new Desk(...) call?",
      reply:
        "The caller supplies the dependency. Spring cannot choose an argument for a construction it does not control.",
    },
    {
      id: "candidates-2",
      section: "Qualifiers & ambiguity",
      title: "Why did renaming a method called local break desk startup?",
      answer:
        "The default bean name came from the method. The qualifier matched that name and lost its match after the rename.",
      followUp: "How would you stabilize it?",
      reply:
        "Give the bean an explicit name or a semantic qualifier shared by the factory and the consumer.",
      scenario: true,
    },
    {
      id: "candidates-3",
      section: "Qualifiers & ambiguity",
      title: "Will @Primary remove other beans from an injected list?",
      answer:
        "No. Primary helps select one value for a single dependency. A collection normally receives all eligible candidates.",
      followUp: "How would you narrow the list?",
      reply:
        "Apply a qualifier that describes the desired subset and test which beans were included.",
    },
  ],
  related: ["beans"],
  check: [
    "The desk requests local and archive is primary. Which eligible bean supplies the desk?",
    2,
    ["Both at once", "The parameter is a single Catalog."],
    ["Archive", "It does not satisfy this qualifier."],
    ["Local", "The qualifier narrows the candidate set."],
  ],
  body: `Yesterday book 7 had one answer, “Dune”. Today the library adds an archive. In that catalog number 7 means “Original edition”. Both answers are correct. A staff desk wants the archive and the front desk wants the local copy. How does Spring know who gets which?

## Ask a deliberately ambiguous question

~~~java
@Bean Catalog local()   { return id -> "Dune"; }
@Bean Catalog archive() { return id -> "Original edition"; }
~~~

Both definitions expose Catalog. Imagine calling \`context.getBean(Catalog.class)\`. It supplies neither a qualifier nor a unique default. Spring raises \`NoUniqueBeanDefinitionException\`. The factory below asks a narrower question, so Spring can still create the desk.

~~~unpack
@Bean Desk desk(@Qualifier("local") Catalog catalog)
@Bean|Registration|Register the returned Desk. The default bean name is the method name.
@Qualifier("local")|Selection rule|Narrow candidates for this parameter. A matching bean name can satisfy this qualifier.
Catalog catalog|Parameter|The selected object must still implement Catalog.
~~~

## Change one word and predict the label

Imagine a small tray with two name cards on it, \`local\` and \`archive\`. Start with every object whose type can satisfy Catalog. A qualifier narrows that set. A primary bean can settle a remaining choice when one object is needed.

| What the desk asks for | What is registered | Result |
| --- | --- | --- |
| Just Catalog, without a matching parameter name | Both, no default | Spring cannot choose |
| Catalog qualified as local | Both, archive is primary | 7 — Dune |
| Catalog qualified as remote | Both, local is primary | No match |
| Just Catalog | Both, archive alone is primary | 7 — Original edition |

The third row catches people. A primary bean is a preferred candidate among those that qualify. A local catalog cannot satisfy an explicit request for a remote one. Spring refuses to invent that business decision.

One finer point. A qualifier can describe a **property** shared by several beans. For example, two different delivery services might both be qualified as domestic. A list qualified as domestic could contain both. A single parameter with that qualifier would still need a winner.

## Choose a policy the next developer can see

Use \`@Primary\` for one common default across unqualified single-object requests. A qualifier expresses a local need, such as the archive desk. Two primary candidates leave another conflict. A parameter name can sometimes help if names are retained, but a rename should not silently change which payment gateway a service uses.

~~~sequence
Type|2 candidates|Both factories produce Catalog. Returning Object from a factory can hide information needed for selection.
Qualifier|1 candidate|Only the local catalog satisfies this desk’s request. The archive remains available to other consumers.
Use|7 — Dune|The desk formats the local title. The bare type lookup still has no unique answer.
~~~

## What if the business needs both?

Suppose every catalog must be checked. Inject \`List<Catalog>\` to receive all matching implementations. Define a meaningful order with \`@Order\` if an earlier match wins. A \`Map<String, Catalog>\` can support selection by a known key. Validate the requested option before lookup. Bean names make fragile public API values, so map external choices explicitly.

> Agar hamesha local catalog chahiye toh wiring mein decide karo. Agar user har request par catalog choose karta hai toh woh decision service ko lena hai.

## A customer chooses at lunchtime

Now both catalogs appear in one search box. Asha selects Local at 12:00. Dev selects Archive one second later. Our singleton search service was constructed at 9 AM. Could changing a constructor annotation at 9 AM possibly tell it what Dev will select three hours later?

Inject both catalogs into the service once. For each search, validate the requested source, choose the corresponding catalog in a local variable and call \`catalog.title(id)\`. Reject an unknown source. Storing the chosen catalog in a field would let Dev change what Asha sees.

The same distinction comes up in payments. “Use the standard gateway for this deployment” is a setup decision. “Choose a gateway using the customer's currency” is a decision the running application makes with each payment.

## What does a missing qualifier look like?

Suppose a rename changes the factory name from \`local\` to \`mainCatalog\`. A desk relying on the old name can now fail at startup even though the returned object is identical. Read the requested qualifier alongside the candidate names. For an important distinction, give the bean an explicit qualifier so a method rename need not change its meaning.`,
};
