export default {
  topic: "java",
  id: "jdbc",
  name: "JDBC & result sets",
  title: "From a SQL row to a Java value",
  related: [],
  drills: [
    {
      id: "jdbc-1",
      section: "JDBC & result sets",
      title: "What does PreparedStatement protect?",
      answer:
        "Binding separates SQL structure from parameter values. User text is supplied as data instead of being concatenated into SQL syntax.",
      followUp: "Can I bind a table name with a question mark?",
      reply:
        "Usually no. Select structural identifiers from a fixed allowlist of valid names.",
    },
    {
      id: "jdbc-2",
      section: "JDBC & result sets",
      title: "Why does my result skip the first row?",
      answer:
        "Calling next once to check whether results exist and again at the start of a while loop advances twice.",
      followUp: "How do I handle every row?",
      reply:
        "Use one while(rows.next()) loop and keep a count if you need to detect an empty result.",
      scenario: true,
    },
    {
      id: "jdbc-3",
      section: "JDBC & result sets",
      title: "How do executeQuery() and executeUpdate() differ?",
      answer:
        "executeQuery() returns a ResultSet. executeUpdate() returns a count for updates such as a conditional debit.",
      followUp: "Why check the count?",
      reply:
        "A successful SQL execution can update zero rows when the balance condition fails.",
    },
    {
      id: "jdbc-4",
      section: "JDBC & result sets",
      title: "Why does a pool run out of connections?",
      answer:
        "A connection may be leaked or held during long unrelated work. Inspect checkout duration, active connections and slow queries.",
      followUp: "What does close often mean on a pooled connection?",
      reply:
        "It releases the logical handle back to the pool for reuse after cleanup.",
      scenario: true,
    },
  ],
  check: [
    "Which call should immediately follow getInt() when SQL null is meaningful?",
    2,
    ["next()", "This moves to another row."],
    ["Read another column", "That changes which getter was most recent."],
    ["wasNull()", "It reports null for the immediately preceding column read."],
  ],
  body: `A database column allows an unknown price. Your Java report turns every missing price into zero. The query was correct. The data loss happened when the result crossed into Java.

## Did the store give away a book?

Two price cells look different in the database. One contains 0, meaning the book is free. The other contains SQL NULL, meaning the price has yet to be decided. A report shows both as free. Where did we lose the distinction?

~~~unpack
int price = rows.getInt(1);
int price|Primitive|This variable cannot represent a missing number. It must hold a whole number.
rows.getInt|JDBC method|Read an integer from the current row. For SQL NULL this getter returns zero.
1|Column number|JDBC counts columns from one. We are asking for the first selected column, not the first row.
~~~

After \`rows.next()\` brings us to a row, call \`rows.getInt(1)\` and immediately ask \`rows.wasNull()\`. The second call tells you whether the **last getter** encountered SQL NULL. If you read another column first, the answer will describe that other column. Try a real zero and a missing price in separate runs.

## Understand the cursor

JDBC is the standard Java database access API. A Connection represents a database session. A PreparedStatement carries SQL with placeholders for values. A ResultSet exposes rows through a cursor initially positioned before the first row. Each successful next moves onto a row. Column positions start at one.

A DataSource commonly supplies pooled connections in a service. DriverManager can obtain connections directly using a JDBC URL and a compatible driver. The following method assumes an existing Connection and a table named books.

~~~java
static Integer price(java.sql.Connection db, long id)
        throws java.sql.SQLException {
    String query = "select price from books where id = ?";
    try (var stmt = db.prepareStatement(query)) {
        stmt.setLong(1, id);
        try (var rows = stmt.executeQuery()) {
            if (!rows.next()) throw new java.util.NoSuchElementException();
            int value = rows.getInt(1);
            return rows.wasNull() ? null : value;
        }
    }
}
~~~

The caller owns the connection. The method owns its statement and result set. Missing row, SQL null and a legitimate zero price have three different outcomes.

## Reproduce the null conversion without a database

A CachedRowSet can store disconnected rows in memory. Build a single nullable column, insert a null and read it using the same cursor methods. This full example uses only the JDK.

~~~java
import java.sql.Types;
import javax.sql.rowset.*;

public class ReadPrice {
    public static void main(String[] args) throws Exception {
        var columns = new RowSetMetaDataImpl();
        columns.setColumnCount(1);
        columns.setColumnName(1, "price");
        columns.setColumnType(1, Types.INTEGER);
        try (var rows = RowSetProvider.newFactory().createCachedRowSet()) {
            rows.setMetaData(columns);
            rows.moveToInsertRow();
            rows.updateNull(1);
            rows.insertRow();
            rows.moveToCurrentRow();
            rows.beforeFirst();
            if (rows.next()) {
                int price = rows.getInt(1);
                System.out.println(price);
                System.out.println(rows.wasNull());
            }
        }
    }
}
~~~

~~~output
0
true
~~~

The program deliberately writes SQL NULL to the first column before reading the row. \`rows.getInt(1)\` must give the Java caller an int, so it returns the JDBC default of 0. The following \`rows.wasNull()\` prints true. The two lines together mean “unknown price”.

Replace \`rows.updateNull(1)\` with \`rows.updateInt(1, 0)\`. The first print stays 0 and the second becomes false. That pair means “free”. A test checking only the price number would pass for both cases and miss the bug.

In a report, read the missing-value flag immediately and pass a nullable value or an explicit missing-price result onward. Once a layer passes only the primitive zero, the screen cannot reconstruct what was in the database.

> Column mein zero tha ya SQL null tha, sirf getInt() se pata nahi chalega. Agla column padhne se pehle wasNull() check karo.

## Debug a partial transfer

A debit and credit on separate auto-committed statements can leave only the debit applied. Use one connection, turn off auto-commit, check both update counts and commit only after both succeed. Roll back on failure before returning the connection. Handle rollback failures without losing the original cause.

In a real test force the second statement to fail and verify both balances using a separate transaction. The disconnected example checks conversion only. The database must verify constraints and atomicity.`,
};
