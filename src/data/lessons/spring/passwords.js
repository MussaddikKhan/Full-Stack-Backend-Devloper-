export default {
  id: "passwords",
  topic: "spring",
  group: "Spring Security",
  name: "Passwords & authentication",
  title: "Why do two encodings of the same password look different?",
  lab: "SecurityTest#passwordCheck",
  drills: [
    {
      id: "passwords-1",
      section: "Passwords & authentication",
      title: "What does UserDetailsService actually return?",
      answer:
        "It supplies user details such as the stored credential representation, authorities and account flags. It does not by itself prove the supplied password is correct.",
      followUp: "Which component normally verifies it in this flow?",
      reply:
        "DaoAuthenticationProvider uses the configured PasswordEncoder as part of authentication.",
    },
    {
      id: "passwords-2",
      section: "Passwords & authentication",
      title: "Why can a database move break valid logins?",
      answer:
        "A shortened column or a lost encoding prefix changes what the verifier reads. A different encoder configuration may also expect a different format.",
      followUp: "What would you compare?",
      reply:
        "Check the schema and format metadata with a disposable account. Never export production credential material to debug it.",
      scenario: true,
    },
    {
      id: "passwords-3",
      section: "Passwords & authentication",
      title: "Is validating a password enough to authorize a payment?",
      answer:
        "No. Authentication establishes an identity. Payment permission, resource ownership and any required additional checks are separate decisions.",
      followUp: "What should the controller trust for identity?",
      reply:
        "Use the verified principal supplied by the configured authentication mechanism.",
    },
    {
      id: "passwords-4",
      title: "Why does a sign-in test pass when the account is disabled?",
      answer:
        "A simulated user bypasses the real provider and its account checks. Verify the test path before changing login behavior.",
      followUp: "What separate test should exist?",
      reply:
        "Use the configured authentication provider with a disabled fixture account and assert that authentication is refused.",
      section: "Passwords & authentication",
      scenario: true,
    },
  ],
  related: [],
  check: [
    "Which assertion verifies that a candidate matches a stored password representation?",
    2,
    ["Compare two new encodings", "Random salts can make them different."],
    [
      "Compare the raw text with the stored string",
      "The representation is deliberately different.",
    ],
    [
      "Use encoder.matches(candidate, stored)",
      "The encoder understands the stored format.",
    ],
  ],
  body: `A registration test encodes a sample password, saves it, and later compares that string with a freshly encoded value. The strings differ. The developer concludes that login is broken. The test was asking the wrong question.

## Follow the registration and login paths

~~~sequence
Register|Encode once|A password encoder creates a stored representation. A random salt lets equal passwords produce different stored strings.
Sign in|Compare|The verifier reads the stored format and compares the candidate using the parameters recorded with that value.
Success|Identity|After the required checks pass, the authentication mechanism establishes the principal and its granted authorities.
~~~

A password encoder performs a deliberately expensive one-way operation. The stored representation includes enough information for verification. Treat it as sensitive data. Keep both raw passwords and stored representations out of responses and logs.

## Check the right operation

~~~unpack
encoder.matches(candidate, stored)
encoder|PasswordEncoder implementation|The lab uses Spring’s BCryptPasswordEncoder class.
matches|Verification method|Returns a boolean for this candidate and stored representation.
candidate, stored|Arguments in order|The first value is the supplied text. The second is the previously encoded value from storage.
~~~

~~~java
String stored = encoder.encode("sample-only");
assertTrue(encoder.matches("sample-only", stored));
assertFalse(encoder.matches("different", stored));
~~~

The example uses a throwaway string for a local test. Real credentials must never be embedded in the project. Choose an established adaptive password encoder supported by the deployment, measure its cost on production-like hardware and plan upgrades through the framework.

## Connect this to form login

For a typical username and password path, a filter extracts credentials and passes an authentication request to an AuthenticationManager. A ProviderManager can delegate to a DaoAuthenticationProvider. A UserDetailsService loads account information. The provider uses a PasswordEncoder and account checks before accepting the identity. The application then uses the authenticated principal for authorization.

A login test using a mock user skips this credential verification. A passing controller test can therefore coexist with a broken account lookup. Test the actual configured sign-in mechanism separately.

> Registration par ek baar encode karke store karo. Login par nayi string bana kar equality mat check karo. Candidate aur stored value ko \`matches()\` mein do.

## Diagnose a migration safely

After a database migration, every login fails. Check the configured encoder, whether the database column truncated stored values, and whether the format identifier expected by a DelegatingPasswordEncoder is present. Use a disposable test account. Restore a supported format or use an approved reset flow. Keep user-facing errors generic while recording safe diagnostic categories internally.`,
};
