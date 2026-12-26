export default {
  id: "method-access",
  topic: "spring",
  group: "Spring Security",
  name: "Method security & ownership",
  title: "Why can two readers with the same role see different books?",
  lab: "SecurityTest#ownership",
  drills: [
    {
      id: "method-access-1",
      section: "Method security & ownership",
      title: "Why use method security when the URL already requires login?",
      answer:
        "A route can establish broad access. A service method can check operation-specific inputs and caller relationships close to the business action.",
      followUp: "Does method security always replace query restrictions?",
      reply:
        "No. A scoped query can enforce which rows are returned, especially for lists and pagination.",
    },
    {
      id: "method-access-2",
      section: "Method security & ownership",
      title: "Why did a direct unit test ignore @PreAuthorize?",
      answer:
        "An object constructed with new is not the proxy created by Spring method security. Calling the method directly tests its Java body only.",
      followUp: "How do I test the rule?",
      reply:
        "Obtain the managed bean in a context with method security enabled and supply known test identities for permitted and denied cases.",
      scenario: true,
    },
    {
      id: "method-access-3",
      section: "Method security & ownership",
      title: "Can @PostAuthorize check ownership after a method returns?",
      answer:
        "It can inspect the returned object before exposing it to the caller. The method has already executed at that point.",
      followUp: "Why avoid relying on it to protect a write?",
      reply:
        "The operation may already have caused a side effect. Check authorization before performing the change.",
    },
  ],
  related: ["owner"],
  check: [
    "Two users have the same role. Which input should identify the caller?",
    0,
    [
      "The authenticated principal",
      "Its identity comes from the configured authentication mechanism.",
    ],
    ["The owner field in the URL", "That is the requested account."],
    ["A submitted display name", "The caller controls that value."],
  ],
  body: `Meera and Dev are both members. Each should see their own private reading list. A route rule that checks only MEMBER would let either user enter the same endpoint. The service also needs to decide which account the caller is allowed to read.

## Identify the trusted value

A URL such as \`/mine/meera\` contains a requested owner. That text comes from the caller. The verified authentication holds the caller's identity. Use the latter as evidence. A requested ID is simply the resource the caller wants.

~~~sequence
Request|/mine/dev|A signed-in member asks for Dev’s private shelf. The URL identifies the requested resource.
Identity|meera|The test security context supplies Meera. The URL cannot change her authenticated name.
Decision|403|The method policy compares the two names and denies this call before returning the private list.
~~~

## Read the rule from left to right

~~~java
@PreAuthorize("#owner == authentication.name")
public String privateBooks(String owner) {
    return "Reading list";
}
~~~

The expression reads the method parameter named owner and compares it with the authenticated name. \`@EnableMethodSecurity\` activates annotation-based checks in the exercise. The Maven build retains method parameter names. For applications where names are unavailable, configure parameter discovery explicitly. The controller calls a separate managed Shelf bean so the method interceptor can run.

A string comparison is intentionally small. Real permissions may involve a stable account ID, tenant, shared access, delegation and expiry. A display name that can be changed is a poor ownership key.

## Push the restriction into the lookup

~~~java
return loans.findByIdAndBorrowerId(loanId, verifiedAccountId)
    .map(LoanView::from)
    .orElseThrow(LoanNotFound::new);
~~~

This sketch describes a production repository with a borrower ID. The basic loan workshop stores a dummy name, so it cannot enforce this rule. The restricted lookup can avoid loading another person's row into the response path. Decide whether the API should report 403 or hide resource existence with 404 and test that contract consistently.

> URL se pata chala kaunsi list maangi gayi hai. Login se pata chala maang kaun raha hai. Dono ko compare kiye bina private data return mat karo.

## Test the case easy to forget

Run the same request as the owner and as a different member. Assert the denied response contains no private data. Repeat the rule for exports, edits and collection endpoints. If the method can also be called from scheduled work, define that caller's authority explicitly instead of assuming a web request is always present.`,
};
