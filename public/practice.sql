-- Prepare · PostgreSQL exercises. Run in a fresh, disposable database.
-- Execute this script once, then try the SQL questions in the same database.
-- Use 1 for the book ID and 'O''Neil' for the member name in ? examples.
-- Cursor example: :wallet = 1, :last_time = '2026-01-02', :last_id = 2.
-- Inbox example: :provider = 'demo', :event = 'payment-1'.
BEGIN;
CREATE TABLE students(id integer PRIMARY KEY);
INSERT INTO students VALUES (1),(2);
CREATE TABLE members(id integer PRIMARY KEY, name text);
INSERT INTO members VALUES (1,'O''Neil'),(2,'Amir');
CREATE TABLE loans(id integer PRIMARY KEY, student_id integer, member_id integer);
INSERT INTO loans VALUES (1,1,1),(2,1,1);
CREATE TABLE customers(id integer PRIMARY KEY);
INSERT INTO customers VALUES (7),(8);
CREATE TABLE orders(id integer PRIMARY KEY, customer_id integer, status text,
                    ordered_on date, created_at timestamp DEFAULT now(), amount integer);
INSERT INTO orders(id,customer_id,status,ordered_on,amount) VALUES
 (1,7,'PAID','2026-01-01',200),(2,7,'PAID','2026-01-01',100),
 (3,7,'PAID','2026-01-03',400),(4,8,'PENDING','2026-01-10',20);
CREATE TABLE employees(id integer PRIMARY KEY, name text, manager_id integer, dept text, salary integer);
INSERT INTO employees VALUES (1,'Sara',NULL,'Java',100),(2,'Joe',1,'Java',100),
 (3,'Anu',1,'Java',90),(4,'Ben',1,'Java',50);
CREATE TABLE transfers(id integer PRIMARY KEY, wallet_id integer, created_at timestamp);
INSERT INTO transfers VALUES (1,1,'2026-01-02'),(2,1,'2026-01-02'),(3,2,'2026-01-03');
CREATE TABLE ledger(id integer PRIMARY KEY, wallet_id integer, amount integer, posted_at timestamp);
INSERT INTO ledger VALUES (1,1,100,'2026-01-02'),(2,1,-20,'2026-01-02');
CREATE TABLE users(email text);
INSERT INTO users VALUES ('Abc@example.org'),(' abc@example.org '),(NULL);
CREATE TABLE payments(order_id integer, amount integer);
INSERT INTO payments VALUES (1,100),(1,100);
CREATE TABLE lines(order_id integer);
INSERT INTO lines VALUES (1),(1),(1);
CREATE TABLE books(id integer PRIMARY KEY, copies integer CHECK(copies>=0));
INSERT INTO books VALUES(1,1);
CREATE TABLE inbox(provider text, event_id text, PRIMARY KEY(provider,event_id));
CREATE TABLE daily_sales(day date PRIMARY KEY, sales integer);
INSERT INTO daily_sales VALUES ('2026-01-01',300),('2026-01-02',0),('2026-01-03',400);
CREATE TABLE jobs(id integer PRIMARY KEY, status text, lease_until timestamptz);
INSERT INTO jobs VALUES (1,'READY',NULL),(2,'READY',NULL);
COMMIT;
