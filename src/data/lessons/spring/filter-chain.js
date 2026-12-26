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
    "The GET request contains a valid member identity but no staff role. What happens at /staff in this lab?",
    1,
    ["401", "The member already has an identity."],
    ["403", "The identity lacks permission."],
    ["200", "The route requires more than being signed in."],
  ],
  body: `Meera can browse the public catalog. Opening the staff page without signing in returns 401. After signing in, the same page returns 403. She has fixed one problem. The second response tells her about a different rule.

## Separate identity from permission

Authentication establishes who the caller is. Authorization evaluates whether that caller may perform this action. A **principal** represents the identity. An **authority** is a granted capability. In Spring Security an Authentication object can carry both, and the SecurityContext holds the current authentication.

~~~sequence
Anonymous|401|The staff route needs a verified identity. Our API entry point responds with 401. A login page application might redirect instead.
Meera|403|The test supplies a signed-in member. Her authorities do not include the staff role.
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

Read the rules from top to bottom. The first applicable request rule supplies the decision. \`hasRole("STAFF")\` normally checks for the authority \`ROLE_STAFF\`. \`authenticated()\` allows an authenticated caller to proceed to the next layer. It says nothing about which private record that user owns.

> Gate par pehle identity check hui. ID valid hone ke baad bhi staff room ke liye alag permission chahiye. Isi liye login ke baad bhi 403 mil sakta hai.

## Build the smallest access matrix

Use four cases, changing one fact at a time. The lab checks public access, anonymous staff access, a regular member and a staff member. \`user("meera")\` supplies an already authenticated test user through Spring Security's MockMvc support. It isolates the rules. No password is checked by that helper. The test configuration lives under test sources. Running the separate loan demo does not install these rules there.

## Debug an unexpected result

Write down the method, path, expected principal and required authority. Verify which chain matched and which request rule won. Check earlier filters too. A POST can fail a CSRF check before the role decision. Use the response and a controlled test, keep credentials out of logs, and include both permitted and denied users in regression tests.`,
};
