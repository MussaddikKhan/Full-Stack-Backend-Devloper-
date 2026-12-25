export default {
  topic: "java",
  id: "runtime",
  name: "How Java runs",
  title: "How Java runs your code",
  related: ["jvm"],
  drills: [
    {
      id: "java-purity",
      section: "How Java runs",
      title: "Is everything in Java an object?",
      answer:
        "No. Primitive values such as int are distinct from objects. Arrays are objects even when they contain primitive elements.",
      followUp: "Why are wrappers useful?",
      reply:
        "They let primitive-like values participate in reference-based APIs such as generic collections.",
    },
    {
      id: "java-system",
      section: "How Java runs",
      title: "What exactly happens in System.out.println(7)?",
      answer:
        "System is a class in java.lang. Its static field out refers to a PrintStream. The compiler chooses that stream’s println(int) overload for 7.",
      followUp: "Can the output destination change?",
      reply:
        "Yes. A process can redirect standard output and Java also provides System.setOut.",
    },
    {
      id: "java-launcher",
      section: "How Java runs",
      title: "Does public void static main compile on Java 17?",
      answer:
        "No. Modifiers such as public and static are written before the return type. The conventional signature is public static void main(String[] args).",
      followUp: "Can it also be final?",
      reply:
        "Yes. Final does not prevent the Java 17 launcher from calling this static method.",
    },
    {
      id: "runtime-1",
      section: "How Java runs",
      title:
        "What makes Java portable if processors use different instructions?",
      answer:
        "A class file targets the JVM instruction set. Each supported platform supplies a JVM that executes those instructions on its hardware.",
      followUp: "What still ties an app to a platform?",
      reply:
        "Native libraries, OS-specific paths and assumptions about the runtime version can break portability.",
    },
    {
      id: "runtime-2",
      section: "How Java runs",
      title: "What is the difference between javac and the JIT?",
      answer:
        "javac creates bytecode before deployment. A just-in-time compiler can turn selected bytecode into machine code while the application runs.",
      followUp: "Will every method become native code?",
      reply:
        "No. A method that runs once may remain interpreted. Optimization policy depends on the JVM and workload.",
    },
    {
      id: "runtime-3",
      section: "How Java runs",
      scenario: true,
      title: "Why is the first request after deployment sometimes slower?",
      answer:
        "The process may still be loading classes, warming up compiled code and establishing connections. I would compare a cold trace with later requests.",
      followUp: "How would you measure steady performance?",
      reply:
        "Warm the system under a representative workload and measure distributions across repeated runs. Report cold-start timing separately.",
    },
    {
      id: "runtime-4",
      section: "How Java runs",
      title: "What does a class loader do?",
      answer:
        "It locates class bytes and defines classes in the JVM. Loaders commonly delegate to a parent before trying their own sources.",
      followUp: "Can two classes with the same full name differ?",
      reply:
        "Yes. Runtime identity includes the defining loader, which matters in plugin systems.",
    },
    {
      id: "runtime-5",
      section: "How Java runs",
      scenario: true,
      title:
        "My code compiles but the JVM cannot find the main class. What should I check?",
      answer:
        "Check the fully qualified name, working directory and classpath root. For package shop use java shop.Wallet from the parent of shop.",
      followUp: "What is a JAR?",
      reply:
        "An archive that can bundle compiled classes, resources and metadata. It still needs a compatible runtime and required dependencies.",
    },
  ],
  body: `You write a few lines of Java, press Run, and see a number on the screen. What happened in between? Follow one tiny wallet program from a text file to the processor that calculates a balance.

## From source code to output

Imagine you’re building a wallet. It holds ₹500, and the owner spends ₹120. Before adding a database, a login screen or Spring Boot, prove that one calculation works.

~~~flow
Source code|Wallet.java|This is the text you edit. The file name matches the public class. The processor cannot execute these words directly.
Compiler|javac|The compiler checks syntax and types. It catches an unknown name such as balnce before any withdrawal happens.
Bytecode|Wallet.class|This file contains instructions for a Java Virtual Machine. Copy it to a compatible runtime and you can run it without recompiling the source.
Runtime|JVM|The virtual machine loads the class and runs main. The program calculates 500 minus 120 and prints 380.
~~~

Save this as \`Wallet.java\`. Read the middle three lines first. An \`int\` stores a whole number. The equals sign assigns a value to a name. The expression inside \`println\` calculates a result and prints it.

~~~java
public class Wallet {
    public static void main(String[] args) {
        int balance = 500;
        int spend = 120;
        System.out.println(balance - spend);
    }
}
~~~

~~~output
380
~~~

A class groups code under a name. In this Java 17 program, \`main\` is the starting method. \`public\` makes it accessible to the launcher, \`static\` lets the launcher call it without building a Wallet object, and \`void\` means the method returns no value. The \`String[]\` receives command-line arguments.

## Compile it yourself

Install a JDK, open a terminal in the file’s folder and run these commands one at a time. You can also use an IDE, but running them once makes the two stages visible.

~~~bash
java -version
javac -version
javac Wallet.java
java Wallet
~~~

The third command creates \`Wallet.class\`. The fourth asks the Java launcher to run the class named Wallet. It prints **380**. Edit 120 to 200 and run only \`java Wallet\` again. You still see 380 because you ran the old class. Compile again and you get 300.

> Samjho tumne recipe change ki, par purana khana serve kar diya. Source badalne aur naya compiled code chalane ke beech ek step hai.

Since Java 11, \`java Wallet.java\` can compile and run a simple source file for you. That shortcut explains why you may have seen a single command in a tutorial.

## JDK, JRE and JVM

| Name | What it gives you | In this example |
| --- | --- | --- |
| JDK | Development tools and a runtime | You use its compiler and launcher |
| JRE | The runtime environment, including libraries and a JVM | Supplies standard classes such as System |
| JVM | The machine that executes class-file instructions | Executes the subtraction |

The distinction is conceptual. Modern installations often ship a JDK or a custom runtime image instead of a separately installed JRE. A server can run compiled code without needing a compiler.

## Under the hood

A class loader finds the bytes. The JVM links the class, including verifying the bytecode, and initializes static state when required. In a typical HotSpot JVM the interpreter can begin executing bytecode immediately. As execution continues, a just-in-time compiler can translate frequently used methods into native instructions tailored to that processor.

Why bother with two compilers? The first creates a portable representation. The second can use facts learned while this specific process runs. For example, if nearly every call goes to the same implementation, the JVM may optimize for it and later undo that optimization when the assumption stops holding.

Try \`javap -c Wallet\`. Look for \`isub\`, the instruction for subtracting two integers. You’ve just connected a line of source to what the VM receives.

## When deployment fails

Suppose the wallet compiles on a laptop using Java 21 but a Java 17 server rejects it with \`UnsupportedClassVersionError\`. Your arithmetic never ran. Compare the build target and runtime before changing business code. A project targeting Java 17 can compile with \`javac --release 17 Wallet.java\` on a suitable newer JDK, as long as the source and APIs fit that release.

**Explain it aloud.** “I compile source into bytecode. A compatible JVM on the target machine loads and executes it. Hot code can be compiled again to native instructions. So I check both the build version and the runtime when deployment fails.”

Now make the spend amount 600. Java prints a negative number. The compiler did its job. The missing part is a business rule, which is where the next lesson starts.`,
};
