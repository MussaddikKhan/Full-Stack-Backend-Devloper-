# Last-copy lab

Use a full JDK 17 or 21 and Maven 3.9. Unzip the project, open a terminal beside `pom.xml` and check `mvn -v` to see which Java Maven uses. The first build downloads dependencies.

## Start with one example

```sh
mvn "-Dtest=CoreTest#manualWiring" test
mvn "-Dtest=CoreTest#wiredBySpring" test
```

Both tests expect the label **7 — Dune**. The first creates the desk by hand. The second asks Spring for it and checks which objects it received. Change the title in `DeskConfig`, rerun the second command and find the expected and actual values in the failure. Restore the title before continuing.

Use **Run lab** in any Spring or persistence chapter to see its exact command and test. Several lessons inspect different parts of the same test. The code is under `src/test/java/dev/prepare`.

| Test class | What to observe |
| --- | --- |
| CoreTest | Wiring, conflicting beans, lifetime, scope and calls through a proxy |
| BootTest | Conditional defaults, profiles and settings |
| WebTest | Request mapping, response types and error responses |
| OperationsTest | Caching and a full worker queue |
| LoanTest | A real service transaction, validation, rollback and two competing requests |
| PersistenceTest | Managed objects, relationships, generated queries and stale writes |
| SecurityTest | Simulated identities, permissions, ownership, CSRF, CORS and password checks |
| ClaimsTest | Expiry and audience rules on synthetic token claims |

Run `mvn "-Dtest=PersistenceTest#queryCount" test` to compare the SELECTs for three shelves. Inspect the assertions as well as the SQL. The second query fetches the same three books in one statement. The first version needs four in this fixture. Some tests deliberately trigger exceptions and may log database or validation warnings. Check Maven's final summary and `target/surefire-reports` if a test fails.

## Run the local API

```sh
mvn test
mvn spring-boot:run
```

The suite contains 35 tests. The server runs until you press Ctrl+C. In another terminal send this request twice with dummy data.

```sh
curl -i http://127.0.0.1:8080/copies/42/loans -H 'Content-Type: application/json' -d '{"borrower":"Asha"}'
```

Expect 201 on the first request, 409 on the second and 400 for a blank borrower. Restarting resets the in-memory H2 database. Trace LoanController → LendingService → Copies.claim → Loans.save. Try adding a read endpoint for availability and check it before and after a checkout.

The API binds to loopback, accepts a free-text borrower and has no login. Keep it local. Security exercises use separate test fixtures and simulated requests. They do not configure authentication for the demo server, issue credentials or verify a live identity provider. Confirm locking behavior and query plans on your deployment database before using them in production.
