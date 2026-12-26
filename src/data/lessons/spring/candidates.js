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
  body: `A new archive feature adds a second Catalog implementation. The feature works in its own tests. The front desk now fails during startup. Both objects are valid. Spring needs to know what this caller means by a catalog.

## Ask a deliberately ambiguous question

~~~java
@Bean Catalog local()   { return id -> "Dune"; }
@Bean Catalog archive() { return id -> "Original edition"; }
~~~

Both definitions expose Catalog. The lab deliberately asks \`context.getBean(Catalog.class)\`. It supplies neither a qualifier nor a unique default. Spring raises \`NoUniqueBeanDefinitionException\`. By contrast, requesting Desk succeeds. Its factory method narrows the choice.

~~~unpack
@Bean Desk desk(@Qualifier("local") Catalog catalog)
@Bean|Registration|Register the returned Desk. The default bean name is the method name.
@Qualifier("local")|Selection rule|Narrow candidates for this parameter. A matching bean name can satisfy this qualifier.
Catalog catalog|Parameter|The selected object must still implement Catalog.
~~~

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

## Break the lab in a useful way

Change the qualifier to \`"remote"\`. Now neither definition matches. Restore it, mark local as primary and rerun. Desk still works, but the assertion expecting a bare lookup failure now fails. Rewrite that assertion to expect the local catalog. A failing test can mean you changed the selection contract deliberately.`,
};
