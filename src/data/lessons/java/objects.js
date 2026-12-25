export default {
  topic: "java",
  id: "objects",
  name: "Classes & objects",
  title: "Building a wallet that protects its rules",
  related: ["encapsulation", "access", "initialization", "final", "static"],
  drills: [
    {
      id: "object-methods",
      section: "Classes & objects",
      title: "What methods does a normal class inherit from Object?",
      answer:
        "Examples include equals, hashCode, toString, getClass, wait, notify and notifyAll. Some operations such as clone have protected access.",
      followUp: "What should I avoid in toString?",
      reply:
        "Secrets, entire object graphs and private customer information. Use bounded diagnostic fields.",
    },
    {
      id: "instance-state",
      section: "Classes & objects",
      title: "How do I access instance state from a static method?",
      answer:
        "Pass an instance to the method or create one. Static code has no implicit this reference.",
      followUp: "Why avoid creating an account to read an existing balance?",
      reply:
        "A new object has its own state. Use the account you intend to read.",
    },
    {
      id: "objects-1",
      section: "Classes & objects",
      title: "Why does the compiler sometimes supply an empty constructor?",
      answer:
        "For an ordinary class with no declared constructors Java provides a default constructor. Declaring any constructor removes that automatic option.",
      followUp: "Why might that break a subclass?",
      reply:
        "An implicit super() call needs an accessible no-argument parent constructor. Supply the required parent arguments explicitly.",
    },
    {
      id: "objects-2",
      section: "Classes & objects",
      title: "Can a constructor be inherited or overridden?",
      answer:
        "No. Constructors initialize a particular class. A subclass can invoke a parent constructor to initialize the inherited part.",
      followUp: "Can a class overload constructors?",
      reply:
        "Yes, by using distinct parameter lists. A constructor can delegate to another constructor using this(...).",
    },
    {
      id: "objects-3",
      section: "Classes & objects",
      title: "When do you use this instead of super?",
      answer:
        "this refers to the current object. super lets a subclass refer to an accessible parent implementation or invoke a parent constructor.",
      followUp: "Can you use this inside a static method?",
      reply:
        "No current instance is supplied to a static method. Pass an instance explicitly if needed.",
    },
    {
      id: "objects-4",
      section: "Classes & objects",
      scenario: true,
      title: "A field is private but another class still changes my list. How?",
      answer:
        "The getter may return a reference to the mutable internal list. Privacy restricts direct access to the field name but does not freeze the object.",
      followUp: "How do you defend both directions?",
      reply:
        "Copy mutable inputs when accepting them and expose safe snapshots on output. Consider mutable elements too.",
    },
    {
      id: "objects-5",
      section: "Classes & objects",
      title: "Is Java purely object oriented?",
      answer:
        "It supports objects, inheritance and dynamic dispatch, but also primitive values and static operations.",
      followUp: "Why does this distinction matter?",
      reply:
        "Primitive and reference types differ in nullability, equality, generic use and memory behavior.",
    },
  ],
  body: `A balance stored in a public variable lets any caller set it to -100. If every caller must remember the same checks, one forgotten check is enough to corrupt the state. Put the checks next to the data.

## Class, object and identity

A class describes what each wallet stores and what operations it supports. An object is one actual wallet. Two wallets can start with ₹500 each and still belong to different people. Spending from one should leave the other alone.

~~~java
final class Wallet {
    private long paise;

    Wallet(long opening) {
        if (opening < 0) throw new IllegalArgumentException();
        this.paise = opening;
    }

    long balance() { return paise; }

    void debit(long amount) {
        if (amount <= 0 || amount > paise)
            throw new IllegalArgumentException();
        paise -= amount;
    }
}
~~~

The constructor runs when we say \`new Wallet(500)\`. It has the class name and no return type. \`this\` is the particular object receiving the call. When two objects exist, each has a separate \`paise\` field.

## Trace a mistake

~~~java
Wallet first = new Wallet(500);
Wallet second = first;
second.debit(200);
System.out.println(first.balance());
~~~

The result is 300. Count the calls to \`new\`. There is only one. If we wanted a second account, we would construct another object. If we made \`paise\` static, even separate instances of this class would share one balance within that class definition. A static field belongs to the class itself.

## Encapsulation and abstraction

An **invariant** is a rule that must remain true after every successful operation. Here the balance cannot be negative. The private field prevents arbitrary external edits and the constructor prevents an invalid initial state. Exposing \`setBalance\` would allow a caller to bypass the debit rule.

**Abstraction** concerns what callers need to know. Checkout asks the wallet to debit a valid amount. It does not calculate the new balance itself. **Encapsulation** is how the implementation controls access to the state and protects that behavior.

> Getter aur setter likh dene se design safe nahi hota. Pehle socho ki kaunsi galat state ko banne hi nahi dena hai.

## Where this design ends

The class is final, which prevents subclassing. The object still changes when debited. It has no storage across restarts and no protection against two simultaneous calls. This is a useful model for one thread, not a complete payment system.

**Exercise.** Add a credit method. Reject negative and zero amounts. Use a checked addition and verify that an overflow leaves the old balance unchanged. Then explain why you would restrict who can call credit even when the amount is valid.

## Debug two accounts that move together

Use the debugger’s Variables panel to compare the object identities of owner, alias and other. A matching starting balance alone tells you nothing about identity.

~~~java
public class Accounts {
    static final class Account {
        private long balance;
        Account(long opening) {
            if (opening < 0) throw new IllegalArgumentException();
            balance = opening;
        }
        void debit(long amount) {
            if (amount <= 0 || amount > balance)
                throw new IllegalArgumentException();
            balance -= amount;
        }
    }

    public static void main(String[] args) throws Exception {
        Account owner = new Account(500);
        Account alias = owner;
        Account other = new Account(500);
        alias.debit(200);
        System.out.println(owner.balance);
        System.out.println(other.balance);
    }
}
~~~

~~~output
300
500
~~~

The enclosing class can see a nested class’s private fields. Add static to the balance field and run again. Both lines now report 300. Separate accounts must own independent balances, so restore the instance field.`,
};
