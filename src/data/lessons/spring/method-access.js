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
Identity|meera|The current security context identifies Meera. The URL cannot change her authenticated name.
Decision|403|The method policy compares the two names and denies this call before returning the private list.
~~~

## Take a request apart before deciding

Here is a tiny loan table. Member 3 is Meera. Member 8 is Dev. Both have the same MEMBER role.

| Loan | Borrower | Copy |
| --- | --- | --- |
| 101 | 3 | 42 |
| 102 | 8 | 43 |
| 103 | 3 | 12 |

If Meera opens loan 101 we can answer yes to two questions. Is she a member? Does that loan belong to her? When she requests loan 102, the first answer stays yes and the second becomes no.

Now look at the collection endpoint. A query for “all loans” followed by a web page that hides Dev's row would still send his data to Meera's browser. Ask for loans belonging to member 3 in the first place. Even the total at the bottom of the page should be two here.

For a page that always means “my loans”, the client need not choose a member ID at all. The service can obtain the member from the signed-in identity. A staff page that genuinely lets someone choose a member needs its own explicit authorization rule.

## Read the rule from left to right

~~~java
@PreAuthorize("#owner == authentication.name")
public String privateBooks(String owner) {
    return "Reading list";
}
~~~

~~~unpack
@PreAuthorize("#owner == authentication.name")
@PreAuthorize|Method annotation|Evaluate the permission expression before the protected method executes.
#owner|Method argument|This is the name from the requested path. It might say dev.
authentication.name|Verified identity|This is the signed-in name. If it says meera, the comparison fails and the method body never runs.
~~~

The quoted part is a Spring expression. Here the equality check compares the two names. It is different from using Java’s reference equality operator on two String objects. \`@EnableMethodSecurity\` activates these method checks. The Maven build retains method parameter names. For applications where names are unavailable, configure parameter discovery explicitly. The controller calls a separate managed Shelf bean so the method interceptor can run.

A string comparison is intentionally small. Real permissions may involve a stable account ID, tenant, shared access, delegation and expiry. A display name that can be changed is a poor ownership key.

## Why put a second check on the service?

Today one controller calls the private reading list. Tomorrow another team adds “email my list” and calls the same service from a second controller. A check that lived only in the first controller would never run for this new caller.

A method rule lets those entry points share the decision when they call the secured bean. Remember the proxy from Spring Core. Calling a protected method directly from another method on the same target can miss that interception. Keep sensitive operations behind an explicit service boundary and check permissions at the point where the data is selected too.

## Push the restriction into the lookup

~~~java
return loans.findByIdAndBorrowerId(loanId, verifiedAccountId)
    .map(LoanView::from)
    .orElseThrow(LoanNotFound::new);
~~~

This sketch describes a production repository with a borrower ID. The basic loan workshop stores a dummy name, so it cannot enforce this rule. The restricted lookup can avoid loading another person's row into the response path. Decide whether the API should report 403 or hide resource existence with 404 and test that contract consistently.

> URL se pata chala kaunsi list maangi gayi hai. Login se pata chala maang kaun raha hai. Dono ko compare kiye bina private data return mat karo.

## What should a refusal contain?

Run the same request as the owner and as a different member. Assert the denied response contains no private data. Repeat the rule for exports, edits and collection endpoints. If the method can also be called from scheduled work, define that caller's authority explicitly instead of assuming a web request is always present.

## What about a parent borrowing for a child?

A strict owner equality rule now rejects a legitimate request. Do we give every parent a staff role? That would grant much wider access than this family needs. Instead represent the relationship. Member 3 may renew loans for member 8 until a particular date. That need not include permission to read past borrowing history. Check the person, the operation, the specific account and the time. A small change in the story changed the rule more than any annotation could infer.`,
};
