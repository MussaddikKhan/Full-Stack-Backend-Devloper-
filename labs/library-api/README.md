# Last-copy lab

Use JDK 17 or 21 and Maven 3.9. Run the following from the folder containing pom.xml.

```sh
mvn test
mvn spring-boot:run
```

In another terminal send this request twice. Use dummy labels only.

```sh
curl -i http://127.0.0.1:8080/copies/42/loans -H 'Content-Type: application/json' -d '{"borrower":"Asha"}'
```

Expect 201 on the first request, 409 on the second and 400 for a blank borrower. Restarting the local server resets the in-memory H2 database. Ctrl+C stops it.

Trace LoanController → LendingService → Copies.claim → Loans.save. Read the four tests in LoanTest, especially the test that forces a rollback. Extend the lab with a read endpoint for copy availability. Verify its behavior before and after a checkout.

This exercise binds to loopback only. It uses a free-text borrower for demonstration, lacks authentication and stores no durable data. Keep it local. Recheck locking and isolation against a real deployment database before drawing conclusions about other engines.
