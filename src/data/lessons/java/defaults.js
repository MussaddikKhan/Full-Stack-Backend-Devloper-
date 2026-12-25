export default {
  topic: "java",
  id: "defaults",
  name: "Interfaces & abstract classes",
  title: "Resolving two inherited implementations",
  related: [],
  drills: [
    {
      id: "defaults-1",
      section: "Interfaces & abstract classes",
      title: "Can an abstract class have a constructor?",
      answer:
        "Yes. A concrete subclass invokes the superclass constructor to establish inherited state. The abstract class itself cannot be directly instantiated.",
      followUp: "Must it contain an abstract method?",
      reply:
        "No. Marking a class abstract can prevent direct construction even if all methods have bodies.",
    },
    {
      id: "defaults-2",
      section: "Interfaces & abstract classes",
      title: "Can a class inherit an interface’s static utility?",
      answer:
        "No. Reference the static method using its declaring interface. Static interface methods do not take part in instance dispatch.",
      followUp: "Can I call it through a variable of the interface type?",
      reply: "No. Use the type name.",
      scenario: true,
    },
    {
      id: "defaults-3",
      section: "Interfaces & abstract classes",
      title: "Can an interface extend more than one interface?",
      answer:
        "Yes. It can combine several contracts. Conflicting default methods may require explicit resolution.",
      followUp: "Can it inherit per-instance fields this way?",
      reply: "No. Interfaces do not supply instance fields.",
    },
    {
      id: "defaults-4",
      section: "Interfaces & abstract classes",
      title: "Why can’t a default method supply a general toString override?",
      answer:
        "Java disallows a default method override-equivalent to a public Object method. Implement it in the class instead.",
      followUp: "Can an interface declare an abstract equals signature?",
      reply:
        "Yes. A matching public Object method does not add a functional method requirement.",
    },
  ],
  check: [
    "Which implementation runs for provider.label() here?",
    2,
    ["Card only", "The runtime class supplies an override."],
    ["Wallet only", "There is no automatic last-interface rule."],
    [
      "Hybrid’s implementation",
      "It resolves both inherited defaults explicitly.",
    ],
  ],
  body: `Two payment providers supply the same default receipt label. A class implements both. If Java quietly chose one, a small library update could change the displayed provider. Java asks the class to resolve the conflict explicitly.

## Choose what the abstraction owns

An interface describes capabilities. It can have abstract methods, static utilities and default instance behavior. Interface fields are public static final. Java 9 also allows private helper methods in interfaces. A class can implement several interfaces.

An abstract class can carry per-object fields, run a constructor and protect shared state behind methods. A class has only one direct superclass. Inherit a base class when valid subclasses really share its contract and initialization rules.

## Pick the implementation deliberately

~~~java
public class ProviderLabel {
    interface Card {
        default String label() { return "card"; }
        static String currency() { return "INR"; }
    }
    interface Wallet {
        default String label() { return "wallet"; }
    }
    static class Hybrid implements Card, Wallet {
        @Override public String label() {
            return Card.super.label() + " or " + Wallet.super.label();
        }
    }

    public static void main(String[] args) throws Exception {
        Card provider = new Hybrid();
        System.out.println(provider.label());
        System.out.println(Card.currency());
    }
}
~~~

~~~output
card or wallet
INR
~~~

The caller sees a Card. The Hybrid override resolves both defaults and explicitly calls the two direct parent interfaces. Static currency belongs to Card itself. It is called through the interface name.

> Card aur Wallet dono label de rahe hain. Ab Hybrid ko khud batana padega ki uska label kya hai.

## Debug the diamond

Remove Hybrid’s override and compile. The compiler reports unrelated defaults. Restore the override and choose an explicit rule. When one inherited interface extends the other and overrides its default, the more specific implementation normally wins. A concrete superclass method takes precedence over an interface default.

Default methods made it possible to evolve existing interfaces with behavior, as in List.sort. Existing implementers still need testing when they already have similarly named methods or combine interfaces.`,
};
