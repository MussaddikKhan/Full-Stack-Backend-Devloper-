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
      title: "How do executeQuery and executeUpdate differ?",
      answer:
        "executeQuery returns a ResultSet. executeUpdate returns a count for updates such as a conditional debit.",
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
    "Which call should immediately follow getInt when SQL null is meaningful?",
    2,
    ["next()", "This moves to another row."],
    ["Read another column", "That changes which getter was most recent."],
    ["wasNull()", "It reports null for the immediately preceding column read."],
  ],
  body: `A database column allows an unknown price. Your Java report turns every missing price into zero. The query was correct. The data loss happened when the result crossed into Java.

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

The primitive int cannot contain null. The getter returns zero, and wasNull reports what happened on the most recent column read. Replace updateNull with \`rows.updateInt(1, 0)\`. The first line stays zero and the second changes to false.

> Column mein zero tha ya SQL null tha, sirf getInt se pata nahi chalega. Agla column padhne se pehle wasNull check karo.

## Debug a partial transfer

A debit and credit on separate auto-committed statements can leave only the debit applied. Use one connection, turn off auto-commit, check both update counts and commit only after both succeed. Roll back on failure before returning the connection. Handle rollback failures without losing the original cause.

In a real test force the second statement to fail and verify both balances using a separate transaction. The disconnected example checks conversion only. The database must verify constraints and atomicity.`,
};
