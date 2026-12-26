import { h2File, h2Url } from "../../javaRuntime.js";

export default {
  topic: "java",
  id: "pooling",
  name: "Connection pools & cleanup",
  title: "Why does the third request wait when the database is idle?",
  related: [],
  drills: [
    {
      id: "pooling-1",
      section: "Connection pools & cleanup",
      title:
        "Why is sharing one Connection field across controllers dangerous?",
      answer:
        "Requests can interfere with each other's transactions and session state. One request might commit or close another request's work.",
      followUp: "What can I share instead?",
      reply:
        "Share a configured thread-safe pool. Each operation borrows its own handle and closes it promptly.",
      scenario: true,
    },
    {
      id: "pooling-2",
      section: "Connection pools & cleanup",
      title: "In which order are JDBC resources closed?",
      answer:
        "Try-with-resources closes resources in reverse declaration order. The result set closes first, then its statement, then the connection.",
      followUp: "What if executing the query throws during setup?",
      reply:
        "Any resources that were successfully initialized earlier are still closed.",
    },
    {
      id: "pooling-3",
      section: "Connection pools & cleanup",
      title: "Would doubling the pool fix high wait time?",
      answer:
        "Only if the database has room for more concurrent work. Long transactions, leaks or downstream delays can consume the extra slots again.",
      followUp: "How do several application replicas affect sizing?",
      reply:
        "Add up the maximum connections of all replicas and leave capacity for maintenance and other clients.",
      scenario: true,
    },
    {
      id: "pooling-4",
      section: "Connection pools & cleanup",
      title:
        "Can I return a ResultSet from a method that closes its statement?",
      answer:
        "The caller gets a cursor whose owner has already closed. Reading from it can fail with a closed result set error.",
      followUp: "What if the result is huge?",
      reply:
        "Read it in bounded pages or process rows while the owning resources remain open. Give slow consumers a clear time limit.",
    },
    {
      id: "pooling-5",
      section: "Connection pools & cleanup",
      title: "How can I distinguish a leak from slow borrowing?",
      answer:
        "After traffic stops, legitimate long operations should eventually return their handles. A persistently high checked-out count deserves a look at acquisition sites.",
      followUp: "What evidence would you capture?",
      reply:
        "Measure how long handles stay checked out and enable targeted pool leak diagnostics, avoiding sensitive SQL parameters.",
      scenario: true,
    },
  ],
  check: [
    "Where does the third request wait when every pool slot is borrowed?",
    0,
    [
      "At getConnection()",
      "The caller needs a handle before it can issue SQL.",
    ],
    ["At ResultSet.next()", "There is no result set yet."],
    ["At commit()", "No transaction has started for this request."],
  ],
  driver: "h2",
  body: `A service allows two database connections. Two requests finish their queries and then wait for a slow delivery partner. A third request cannot even start its query. The database shows no active SQL. To solve this, time how long each request owns a connection.

## Follow a single borrowed connection

Opening a physical database connection can involve a network handshake and authentication. A pool can keep those physical connections available for reuse. An application normally borrows a **logical handle** for a short operation through the JDBC \`DataSource\` interface.

~~~unpack
try (Connection db = pool.getConnection()) {
Connection|JDBC interface|This handle represents your temporary access to a database session.
db|Local variable|Only use it inside the block that owns the loan.
pool.getConnection()|Borrow operation|Wait for capacity or obtain a connection. Leaving the try block calls close() even if an exception escapes.
~~~

A pool can run out of capacity even without a permanent leak. Borrowing for a three-second HTTP call around a ten-millisecond query holds that slot roughly three hundred times as long as the SQL alone needs.

## Read the incident as a timeline

~~~sequence
Request A|1 of 2|A borrows a connection, reads an order and waits for the delivery partner inside its try block.
Request B|2 of 2|B does the same. Both sessions may look idle on the database.
Request C|Waiting|C waits at getConnection(). Optimizing its query cannot help yet because the query has not started.
~~~

> Restaurant ki dono tables par log khana kha chuke hain, par abhi baithe hain. Kitchen khali hote hue bhi teesre customer ko table nahi milegi. Connection kab wapas aaya, woh time dekho.

Move the partner call outside the borrowing block when the business rule permits. If the order might change while you are away, check the order version again in a short update transaction.

## Watch an exception return a connection

Place [${h2File}](${h2Url}) in the same folder as this example. It includes the small H2 pool used here. The named pool class is specific to H2. The connection, statement and result set are standard JDBC interfaces.

~~~java
import java.sql.*;
import org.h2.jdbcx.JdbcConnectionPool;

public class PoolReturn {
    public static void main(String[] args) throws Exception {
        JdbcConnectionPool pool = JdbcConnectionPool.create(
            "jdbc:h2:mem:shop", "sa", "");
        pool.setMaxConnections(1);
        pool.setLoginTimeout(2);
        try {
            try (Connection db = pool.getConnection();
                 Statement query = db.createStatement()) {
                System.out.println("Borrowed " + pool.getActiveConnections());
                query.executeQuery("select * from missing_orders");
            } catch (SQLException failure) {
                if (!"42S04".equals(failure.getSQLState())
                        && !"42S02".equals(failure.getSQLState())) throw failure;
                System.out.println("Table missing");
            }
            System.out.println("After failure " + pool.getActiveConnections());
            try (Connection db = pool.getConnection();
                 Statement query = db.createStatement();
                 ResultSet rows = query.executeQuery("select 42")) {
                if (rows.next()) System.out.println("Next query " + rows.getInt(1));
            }
        } finally {
            pool.dispose();
        }
    }
}
~~~

~~~output
Borrowed 1
Table missing
After failure 0
Next query 42
~~~

The first query deliberately names a table that does not exist. Java closes the statement and then the connection **before** entering the catch block. The active count falls to zero. With a one-slot pool, the next successful query is evidence that a slot really is available again. Disposing of the entire pool belongs at application shutdown.

## Debug the timeout that happened first

A **borrow timeout** means a request waited for a connection. A **query timeout** concerns SQL after it started. A **network timeout** can involve a stalled exchange with the database. Read the first failing call in the stack trace and graph active loans, waiting callers, loan duration and query duration separately.

If you turn auto-commit off, explicitly commit on success and roll back on error before giving the session back. Do not rely on a particular pool to rescue an unfinished transaction. Keep the result set inside its owning block and return ordinary Java data to callers.`,
};
