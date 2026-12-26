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
    "How should the login provider check the password supplied by Meera?",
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
  body: `Meera registers, signs out and immediately signs back in. She typed the same password twice. The two encoded strings in a developer's example are different. How can the application tell whether Meera typed the right password?

## What should the library keep?

Think about the question the application needs to answer next week. It needs to decide whether a password supplied at sign-in matches the one Meera chose. It has no business reason to display her old password.

Spring Security provides the PasswordEncoder interface. Its \`encode()\` method produces a value suitable for password verification. Its \`matches()\` method accepts a new candidate and the stored representation and answers yes or no. The encoder handles the details of its format.

A modern password encoder such as BCryptPasswordEncoder includes a random value called a **salt** when preparing a new stored value. This lets even the same password produce different stored strings. The information needed to check a candidate is carried in that stored format. The application can ask the encoder to verify the candidate without recovering the original text.

This also explains a familiar product decision. A “forgot password” flow verifies the user's right to set a **new** password. The application should never email the old one back.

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
encoder|PasswordEncoder implementation|Here the encoder is an instance of Spring’s BCryptPasswordEncoder class.
matches|Verification method|Returns a boolean for this candidate and stored representation.
candidate, stored|Arguments in order|The first value is the supplied text. The second is the previously encoded value from storage.
~~~

Read these outcomes as answers to three different questions.

| Operation | Expected result in this example |
| --- | --- |
| Encode the same input twice with BCryptPasswordEncoder | Usually two different strings |
| Ask \`encoder.matches(candidate, stored)\` with the correct input | true |
| Ask the same method with a different input | false |

A match settles only the password question. A disabled account might still have a correct password. A staff-only page also needs a staff permission. We have three decisions, and a true answer to the first settles neither of the others.

## Connect this to form login

For a typical username and password path, a filter extracts credentials and passes an authentication request to an AuthenticationManager. A ProviderManager can delegate to a DaoAuthenticationProvider. A UserDetailsService loads account information. The provider uses a PasswordEncoder and account checks before accepting the identity. The application then uses the authenticated principal for authorization.

A login test using a mock user skips this credential verification. A passing controller test can therefore coexist with a broken account lookup. Test the actual configured sign-in mechanism separately.

> Registration par ek baar encode karke store karo. Login par nayi string bana kar equality mat check karo. Candidate aur stored value ko \`matches()\` mein do.

## Translate those framework names into jobs

Suppose Meera submits her login form. The filter gathers what she supplied. The manager is the place Spring asks to authenticate that request. A provider that understands usernames and passwords handles this kind of request.

The provider needs the account on file. It can ask \`UserDetailsService.loadUserByUsername()\` for that account. The service may find the row in a database and return account status, the encoded value and authorities. Loading this row proves only that an account exists. The provider still needs the encoder and the account checks.

This division helps you debug. If the lookup returns no account, changing the password encoder addresses the wrong step. If only one account fails after suspension, compare account state using an authorized support workflow. Never ask a user to send you their password.

## Diagnose a migration safely

After a database migration, every login fails. Check the configured encoder, whether the database column truncated stored values, and whether the format identifier expected by a DelegatingPasswordEncoder is present. Use a disposable test account. Restore a supported format or use an approved reset flow. Keep user-facing errors generic while recording safe diagnostic categories internally.`,
};
