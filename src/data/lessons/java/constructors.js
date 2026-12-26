export default {
  topic: "java",
  id: "constructors",
  name: "Constructors & static",
  title: "In what order does a class come to life?",
  related: [],
  drills: [
    {
      id: "constant-inline",
      section: "Constructors & static",
      title:
        "Why does a client still see yesterday’s public constant after a library upgrade?",
      answer:
        "A final primitive or String initialized with a compile-time constant expression can be inlined into client code. Replacing only the library may leave the old value.",
      followUp: "How can I update the client?",
      reply:
        "Rebuild dependents. Expose a method or configuration for values expected to change independently.",
      scenario: true,
    },
    {
      id: "constructors-1",
      section: "Constructors & static",
      title: "When does Java supply a default constructor?",
      answer:
        "A normal class gets a compiler-provided no-argument constructor if it declares no constructors. It must be possible to call the parent constructor.",
      followUp: "What if the parent has only a parameterized constructor?",
      reply:
        "Write a child constructor that explicitly invokes an accessible parent constructor with arguments.",
    },
    {
      id: "constructors-2",
      section: "Constructors & static",
      title: "Does a constructor return the new instance?",
      answer:
        "Constructors have no return type. The new expression produces the reference after successful construction.",
      followUp: "What if I add void before the name?",
      reply:
        "That declares a method with a misleading name. It is no longer a constructor.",
    },
    {
      id: "constructors-3",
      section: "Constructors & static",
      title: "Why are constructors neither inherited nor overridden?",
      answer:
        "They initialize a specific class. Each subclass must establish its own state and delegate to a superclass constructor.",
      followUp: "Can constructors be overloaded?",
      reply:
        "Yes. Different parameter lists can delegate to one validating constructor.",
    },
    {
      id: "constructors-4",
      section: "Constructors & static",
      title: "Why is a static counter shared by unrelated requests?",
      answer:
        "The field belongs to the defining class rather than each instance. Requests in one process may see the same field.",
      followUp: "Can I rely on one count across servers?",
      reply:
        "No. Separate JVMs or defining class loaders can have separate state.",
      scenario: true,
    },
    {
      id: "constructors-5",
      section: "Constructors & static",
      title: "What is a blank final field?",
      answer:
        "A final field without a declaration initializer. Each normally completing constructor path must assign the instance field exactly once.",
      followUp: "Can a final array still change?",
      reply: "Yes. Its reference stays fixed while its slots can change.",
    },
  ],
  check: [
    "Why does Child.printFee() initially see zero?",
    2,
    ["The class was never loaded", "The static initializer has already run."],
    [
      "Constructors disable dynamic dispatch",
      "The child implementation actually runs.",
    ],
    [
      "The child initializer has not run yet",
      "The object has its default fields during the parent call.",
    ],
  ],
  body: `A child class sets a fee to 20. A method called inside the parent constructor prints zero. The same method prints 20 a moment later. Follow one construction from class initialization to the final object.

## Why a fee briefly looks free

A constructor is the code that sets up a new object. Our \`Child\` class inherits from a parent. Imagine adding a print statement to each part of the setup. You might expect the first fee you see to be 20 because the child says \`int fee = 20;\`. Java has some work to do before that line runs.

~~~unpack
Child child = new Child();
Child|Class|This type inherits behaviour from a parent and defines its own fee.
child|Variable|This name receives the finished object reference after construction succeeds.
new Child()|Object creation|Java reserves space, sets fields to defaults and runs the constructor chain. The empty parentheses supply no arguments.
~~~

~~~sequence
Allocation|0|Space exists for the whole object. The default value of an int field is zero.
Parent runs|Prints 0|The parent calls a method that the child overrides. Java picks the child’s method even though the child’s field initializer has not run.
Child runs|Now 20|The fee initializer finally writes 20. A later call on the completed object prints the intended fee.
~~~

If a real constructor sent that first fee to a billing service, the mistake would survive long after the object looked correct. Keep overridable calls out of constructors.

## Separate class work from object work

When a class is first actively used, its superclass normally initializes first. Static field initializers and blocks run in textual order for that class. Each new object starts with default field values. In Java 17 the constructor chain reaches a superclass constructor before the subclass’s instance initializers and constructor body run.

\`this\` names the current object. \`this(...)\` delegates to another constructor of the same class. \`super(...)\` delegates to a parent constructor. In Java 17 a direct constructor invocation must come first, so you cannot write both in one constructor body.

## Observe an early method call

~~~java
public class Construction {
    static class Parent {
        Parent() { printFee(); }
        void printFee() { System.out.println("parent"); }
    }
    static class Child extends Parent {
        static { System.out.println("class ready"); }
        int fee = 20;
        @Override void printFee() { System.out.println(fee); }
    }

    public static void main(String[] args) throws Exception {
        Child child = new Child();
        child.printFee();
        new Child();
    }
}
~~~

~~~output
class ready
0
20
0
~~~

Count **class initializations** separately from **objects created**.

1. The first \`new Child()\` triggers class initialization. The static block prints “class ready”.
2. During construction, the parent calls \`printFee()\`. Java finds the override in Child. The fee field still holds its default 0.
3. The child’s initializer sets the fee to 20. The explicit \`child.printFee()\` after construction sees 20.
4. The second \`new Child()\` creates another object. Its parent again calls the override too early, so the fourth line is 0. There is no second static message and no explicit print after this construction.

Move the print out of the parent constructor and call it only on a finished object. That removes the accidental zero without forcing the parent to understand a child’s fields.

> Child object ban raha hai, par parent ka constructor abhi chal raha hai. Child ka method call ho sakta hai jab uski fields ki asli values abhi set hi nahi hui hain.

## Debug a partially built object

Break in Parent and step into printFee(). Inspect the actual class and value of fee. Move the call out of construction, or use a private helper that only reads initialized parent state. Avoid publishing this to a listener or starting a thread from the constructor. Another caller could see unfinished fields.`,
};
