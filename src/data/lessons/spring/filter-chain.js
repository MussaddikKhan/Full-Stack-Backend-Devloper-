export default {
  id: "filter-chain",
  topic: "spring",
  group: "Spring Security",
  name: "Security filter chain",
  title: "Why did the request stop before my controller?",
  lab: "SecurityTest#accessMatrix",
  drills: [
    {
      id: "filter-chain-1",
      section: "Security filter chain",
      title:
        "How does securityMatcher differ from requestMatchers inside authorization?",
      answer:
        "A chain-level securityMatcher selects requests for the entire filter chain. Inside it, requestMatchers select authorization rules within that chain.",
      followUp: "What if a request matches no configured security chain?",
      reply:
        "Spring Security's web filter rules may not protect it. Include an appropriate fallback chain and test uncovered routes.",
    },
    {
      id: "filter-chain-2",
      section: "Security filter chain",
      title: "Why did an authenticated employee still receive 403?",
      answer:
        "Being authenticated only supplies an identity. Check the actual authorities and whether the rule expects a role prefix or a specific authority.",
      followUp: "What is the difference between hasRole and hasAuthority?",
      reply:
        'With the usual defaults hasRole("STAFF") checks ROLE_STAFF. hasAuthority checks the exact supplied string.',
      scenario: true,
    },
    {
      id: "filter-chain-3",
      section: "Security filter chain",
      title: "What does permitAll() do to other filters?",
      answer:
        "It permits the authorization decision for the matching request. Other protections in the chain can still run.",
      followUp: "Why can a public POST still be rejected?",
      reply:
        "CSRF protection may require a valid token depending on the configured policy.",
    },
    {
      id: "filter-chain-4",
      section: "Security filter chain",
      title: "Does a 401 always mean the user typed a wrong password?",
      answer:
        "It can also mean no credentials were supplied, an access token expired or another authentication check failed.",
      followUp: "Why might a browser get a redirect instead?",
      reply:
        "The configured authentication entry point can initiate an interactive login flow.",
    },
  ],
  related: ["securitychain"],
  check: [
    "The GET request contains a valid member identity but no staff role. What happens at /staff under these rules?",
    1,
    ["401", "The member already has an identity."],
    ["403", "The identity lacks permission."],
    ["200", "The route requires more than being signed in."],
  ],
  body: `Meera can browse the public catalog. Opening the staff page without signing in returns 401. After signing in, the same page returns 403. She has fixed one problem. The second response tells her about a different rule.

## Follow Meera through the front door

The library lets anyone look at the catalog. To see her borrowed books, Meera must show her membership card. To change a fine, she needs staff permission too. What would the receptionist ask in each case?

| Request | Is an identity needed? | Is any signed-in member enough? |
| --- | --- | --- |
| Browse the public catalog | No | Anyone can browse |
| Open my account | Yes | The account must belong to that member |
| Enter the staff page | Yes | The caller needs the staff role |

Imagine putting all three checks inside the checkout method. What about the staff page, downloads and other controllers? You would have to remember the same checks at dozens of entry points. Spring Security lets us put common web rules on the route into the application. We can still make more specific decisions inside the service.

A **filter** is a component through which a web request passes. It can continue to the next component, or it can produce a response and stop. A chain is an ordered list of those components. This is why the controller breakpoint from our MVC chapter might never fire.

## Separate identity from permission

Authentication establishes who the caller is. Authorization evaluates whether that caller may perform this action. A **principal** represents the identity. An **authority** is a granted capability. In Spring Security an Authentication object can carry both, and the SecurityContext holds the current authentication.

~~~sequence
Anonymous|401|The staff route needs a verified identity. Our API entry point responds with 401. A login page application might redirect instead.
Meera|403|Meera has signed in successfully. Her authorities do not include the staff role.
Staff member|200|The request has the required role. The controller can run and return Staff.
~~~

## Trace one request before MVC

A servlet filter can end a request before it reaches the DispatcherServlet. Spring Security's FilterChainProxy chooses the first matching SecurityFilterChain. Filters in that chain can establish the security context, process credentials and enforce authorization. An authentication entry point handles a request that needs authentication. An access denied handler normally responds to an authenticated caller lacking permission.

~~~java
http.authorizeHttpRequests(rules -> rules
    .requestMatchers("/catalog").permitAll()
    .requestMatchers("/staff").hasRole("STAFF")
    .requestMatchers("/mine/*", "/renew").authenticated()
    .anyRequest().denyAll());
~~~

~~~unpack
.requestMatchers("/staff").hasRole("STAFF")
requestMatchers|Method|Choose which requests this particular rule describes.
"/staff"|Path|This example selects the staff endpoint.
hasRole("STAFF")|Permission check|With the usual prefix, require the granted authority ROLE_STAFF.
~~~

Read the rules from top to bottom. The first applicable request rule supplies the decision. \`hasRole("STAFF")\` normally checks for the authority \`ROLE_STAFF\`. \`authenticated()\` allows an authenticated caller to proceed to the next layer. It says nothing about which private record that user owns.

> Gate par pehle identity check hui. ID valid hone ke baad bhi staff room ke liye alag permission chahiye. Isi liye login ke baad bhi 403 mil sakta hai.

## There are two different decisions about order

Imagine an application with two sets of rules. One handles addresses under \`/api/\` and returns JSON errors. The other handles ordinary web pages and sends people to a login page. Which one should handle \`/api/loans\`?

First Spring Security chooses a matching chain. If an overly broad web chain is first, the request may end up at an HTML login page. A client expecting JSON then reports a parsing problem. The controller might be fine. The wrong chain received the request.

Inside the chosen chain, the authorization rules are ordered too. A broad requirement for every signed-in member must not accidentally cover a staff operation before its stricter rule gets a turn. Put the specific rules where they will be considered first and give all remaining requests a deliberate policy.

## What 401 and 403 tell us here

A 401 on this protected API means the request lacks acceptable authentication. A 403 for signed-in Meera at the staff page means her membership does not satisfy the staff rule. Asking her to type the same password three more times cannot give her a new role. A 403 on a POST can have another explanation, such as a missing CSRF token. Always include the method and route in your explanation.

One detail about the optional example matters here. \`user("meera")\` supplies an already authenticated test user through Spring Security's MockMvc support. It isolates the rules. No password is checked by that helper. The test configuration lives under test sources. Running the separate loan demo does not install these rules there.

## Debug an unexpected result

Write down the method, path, expected principal and required authority. Verify which chain matched and which request rule won. Check earlier filters too. A POST can fail a CSRF check before the role decision. Use the response and a controlled test, keep credentials out of logs, and include both permitted and denied users in regression tests.`,
};
