import { h2File, h2Url } from "../../javaRuntime.js";

export default {
  topic: "java",
  id: "batch",
  name: "JDBC batches & savepoints",
  title: "When row three fails, which orders actually stay?",
  related: [],
  drills: [
    {
      id: "batch-1",
      section: "JDBC batches & savepoints",
      title: "Does addBatch() insert a row immediately?",
      answer:
        "It captures the current bound values for later execution. The program asks the driver to execute the pending commands with executeBatch().",
      followUp: "Should I bind every parameter again?",
      reply:
        "Yes when values can differ. Previous parameter bindings can remain until replaced or cleared.",
    },
    {
      id: "batch-2",
      section: "JDBC batches & savepoints",
      title:
        "The driver reports two successful updates. Can I email both customers now?",
      answer:
        "No. An outer rollback could still remove both orders. Send only after a confirmed commit or store an outgoing event in the same transaction.",
      followUp: "Why store the event?",
      reply:
        "If the process crashes after commit, a separate sender can still find a durable record of what needs sending.",
      scenario: true,
    },
    {
      id: "batch-3",
      section: "JDBC batches & savepoints",
      title: "Does releasing a savepoint commit its earlier rows?",
      answer:
        "No. It removes the ability to roll back to that point. The outer transaction still decides what persists.",
      followUp: "Can the same savepoint be used after commit?",
      reply:
        "No. It belongs to the transaction and connection that created it.",
    },
    {
      id: "batch-4",
      section: "JDBC batches & savepoints",
      title: "What if the connection drops during commit()?",
      answer:
        "The client may not know whether the database committed before the reply was lost. Inspect a durable import ID before repeating the operation.",
      followUp: "How could a retry avoid duplicate orders?",
      reply:
        "Use a stable unique key for each genuine order and verify that a conflicting row represents the same data.",
      scenario: true,
    },
    {
      id: "batch-5",
      section: "JDBC batches & savepoints",
      title: "How should I choose a batch size?",
      answer:
        "Start with a modest batch and measure throughput, driver memory, lock duration and retry cost. A single huge list can be expensive to keep and repeat.",
      followUp: "Do smaller batches require more commits?",
      reply:
        "No. Multiple executeBatch() calls can run inside one transaction.",
    },
  ],
  check: [
    "The duplicate triggered rollback(mark), followed by a successful commit. What remains?",
    1,
    ["No orders", "A full rollback would undo 10 as well."],
    ["Only 10", "Its insert happened before the savepoint."],
    ["10, 11 and 12", "The rollback removes successful file entries too."],
  ],
  driver: "h2",
  body: `You import orders 10, 11 and 12. The file accidentally repeats 11. The driver reports a failed batch, yet a teammate finds new orders in the table. The puzzle has two different parts. How were the commands sent? Which changes did we decide to keep?

## Give each JDBC call one job

With \`PreparedStatement\` you write the SQL once. Set the question mark to an ID, call \`addBatch()\` to capture the current parameter values, then repeat. \`executeBatch()\` asks the driver to execute that list. The driver may reduce network trips. Check its settings before assuming the whole batch became one database request.

A **transaction** sets the boundary for keeping changes. By default a new JDBC connection uses auto-commit. Turn it off **before** the work that should succeed together. A savepoint is a named position inside that transaction.

~~~unpack
Savepoint mark = db.setSavepoint("before_file");
Savepoint|JDBC interface|Represents a position we can return to in the current transaction.
mark|Local variable|Pass this exact handle back to the same connection.
db.setSavepoint("before_file")|Connection method|Remember where the file import begins. Nothing has been committed by this call.
~~~

## Predict the result before reading the catch block

Order 10 was entered manually. Only the uploaded file should be rejected. In this example the file contains 11, 12 and another 11. The primary key makes the duplicate illegal.

~~~sequence
Manual order|10|This insert is still uncommitted. Make the savepoint immediately after it.
File|11, 12, 11|The driver encounters a duplicate. Some earlier commands may already have succeeded inside the transaction.
Recovery|10|Roll back to the savepoint to discard the file. Commit the surviving manual order.
~~~

> Order 10 savepoint se pehle aaya tha. File uske baad aayi. File ka kaam wapas liya toh 10 bacha, lekin usko pakka karne ke liye ab bhi \`commit()\` chahiye.

## Run a real database in memory

This lab and the next use the same H2 driver. Put [${h2File}](${h2Url}) beside the downloaded Java file. You only need this one additional file. H2 runs inside the program and the in-memory database disappears when its last connection closes.

~~~java
import java.sql.*;

public class OrderBatch {
    public static void main(String[] args) throws Exception {
        try (Connection db = DriverManager.getConnection("jdbc:h2:mem:orders");
             Statement sql = db.createStatement()) {
            sql.execute("create table orders (id int primary key)");
            db.setAutoCommit(false);
            try {
                sql.executeUpdate("insert into orders values (10)");
                Savepoint mark = db.setSavepoint("before_file");
                try (PreparedStatement insert = db.prepareStatement(
                        "insert into orders values (?)")) {
                    for (int id : new int[]{11, 12, 11}) {
                        insert.setInt(1, id);
                        insert.addBatch();
                    }
                    insert.executeBatch();
                } catch (BatchUpdateException failure) {
                    if (!"23505".equals(failure.getSQLState())) throw failure;
                    db.rollback(mark);
                    System.out.println("Duplicate, file reverted");
                }
                db.commit();
            } catch (SQLException failure) {
                db.rollback();
                throw failure;
            }
            try (ResultSet rows = sql.executeQuery("select id from orders order by id")) {
                while (rows.next()) System.out.println("Kept " + rows.getInt(1));
            }
        }
    }
}
~~~

~~~output
Duplicate, file reverted
Kept 10
~~~

H2 reports the duplicate key with SQL state \`23505\`. The inner catch handles that specific case. A different SQL error reaches the outer catch where the whole transaction is rolled back. We created the table before starting the transaction because some databases commit around schema changes.

Replace the final 11 with 13 and rerun. The catch block is skipped and the query prints 10, 11, 12 and 13. Now put the duplicate back and change \`db.rollback(mark)\` to \`db.rollback()\`. Even 10 disappears.

## Investigate a partial import

A \`BatchUpdateException\` can carry update counts. The first count belongs to the first command. Some drivers stop at the first error and some keep executing. \`Statement.SUCCESS_NO_INFO\` means success without an exact count. \`Statement.EXECUTE_FAILED\` represents a failed entry when the driver continues. Those counts describe execution. Only the transaction outcome tells you what stayed.

Keep the original row numbers with each batch for error reporting. Verify savepoint support on your target database. If the requirement is all-or-nothing for the entire upload, roll back everything on an error. Committing every chunk changes what a user sees after a crash.`,
};
