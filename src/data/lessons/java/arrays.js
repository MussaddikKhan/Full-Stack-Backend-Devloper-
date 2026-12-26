export default {
  topic: "java",
  id: "arrays",
  name: "Arrays & varargs",
  title: "What an array copy really copies",
  related: [],
  drills: [
    {
      id: "varargs-signature",
      section: "Arrays & varargs",
      title: "Can I overload int[] with int... ?",
      answer:
        "No. Varargs compiles to an array parameter. Both declarations would have the same signature.",
      followUp:
        "Can I pass individual integers to a method declared with int[]?",
      reply: "No. The varargs declaration allows that call syntax.",
    },
    {
      id: "arrays-1",
      section: "Arrays & varargs",
      title: "Why does Arrays.asList(intArray) give a list of size one?",
      answer:
        "The primitive array itself becomes a single reference argument. Its elements are not boxed individually.",
      followUp: "How can I make a List of Integer?",
      reply:
        "Use Arrays.stream(numbers).boxed().toList() in Java 17. Use mapToInt(Integer::intValue).toArray() for the reverse.",
    },
    {
      id: "arrays-2",
      section: "Arrays & varargs",
      title:
        "Why can an array assignment compile and then throw ArrayStoreException?",
      answer:
        "A String array can be viewed as Object[]. The runtime still checks each store against the real component type and rejects an Integer.",
      followUp: "When would a generic List catch this earlier?",
      reply:
        "A List of String cannot be assigned to a List of Object in ordinary type-safe code.",
      scenario: true,
    },
    {
      id: "arrays-3",
      section: "Arrays & varargs",
      title: "How do I compare two arrays by contents?",
      answer:
        "Use Arrays.equals for a flat array and Arrays.deepEquals() for an array of rows. Ordinary array equals compares identity.",
      followUp: "What about hashing nested arrays?",
      reply:
        "Use the matching deepHashCode() when deep equality defines your key.",
    },
    {
      id: "arrays-4",
      section: "Arrays & varargs",
      title: "Can a method have two varargs parameters?",
      answer:
        "No. A variable-length parameter must be the last one. It receives an array.",
      followUp: "What is passed when no values are supplied normally?",
      reply: "An empty array. An explicit null array is a different call.",
    },
  ],
  check: [
    "What does cloning an int[][] share?",
    2,
    ["The outer array", "Clone creates a new outer object."],
    ["No arrays", "The copy is shallow."],
    ["Inner rows", "Their references were copied into new outer slots."],
  ],
  body: `You copy exam scores before a correction. A change to the new copy also changes last week’s report. Draw a separate box for every array created and an arrow for every reference.

## A copy with a shared first row

Draw two sheets of paper. On the first, write the locations of two score sheets, one holding 3 and 5, the other holding 7. Copy only the list of locations. You now have two lists pointing to the same two score sheets. Editing a score through either list changes what the other reader sees.

~~~unpack
int[][] shallow = original.clone();
int[][]|Array type|Each entry of the outer array refers to another array of whole numbers. The rows may differ in length.
shallow|New variable|The name gives us access to the copied outer array.
original.clone()|Method call|Make a new outer array and copy its entries. Here each entry is a reference to a row.
~~~

~~~sequence
Before|3, 5|original[0] and shallow[0] refer to the same row. Index 0 means the first position.
Edit|Write 9|shallow[0][0] = 9 follows the copied reference and changes the first number in that shared row.
Read again|9, 5|original[0][0] now gives 9. Replacing the whole row in shallow instead would change only its own outer entry.
~~~

## Allocate rows and columns

\`new int[3]\` creates three zero-initialized values. Valid positions run from zero through length minus one. An array never grows. Arrays.copyOf() returns a different array and fills extra positions with defaults.

An \`int[][]\` is an array of references to int arrays. Rows can have different lengths. Copying the outer array only copies the references. This is called a shallow copy.

## Trace the shared row

~~~java
import java.util.Arrays;

public class ScoreRows {
    static int sum(int... scores) {
        int result = 0;
        for (int score : scores) result += score;
        return result;
    }

    public static void main(String[] args) throws Exception {
        int[][] original = {{3, 5}, {7}};
        int[][] shallow = original.clone();
        shallow[0][0] = 9;
        System.out.println(original[0][0]);
        int[][] independent = Arrays.stream(original)
            .map(int[]::clone).toArray(int[][]::new);
        independent[0][0] = 1;
        System.out.println(Arrays.deepToString(original));
        System.out.println(sum(original[0]));
    }
}
~~~

~~~output
9
[[9, 5], [7]]
14
~~~

The first 9 proves that both arrays share row zero. By the time we make the independent copy the original is already \`[[9, 5], [7]]\`. Copying at this point cannot bring the old 3 back.

Read \`.map(int[]::clone)\` as “for every row, call its own clone method”. This example has no missing rows. A null row would need a check before calling \`clone()\`. Assigning 1 into the independent copy now leaves the original 9 alone. \`Arrays.deepToString(original)\` shows the nested arrays.

Finally \`original[0]\` contains 9 and 5. The method \`sum(int... scores)\` accepts an array or individual numbers. Its loop adds 9 and 5, so 14 is the last answer. Replace the call with \`sum(9, 5)\`. It produces the same result.

> Outer array copy hua hai, andar ki rows abhi bhi same hain. Debugger mein dono arrays ki pehli row ka object ID compare karo.

## Debug the last index

Change a loop condition from \`i < scores.length\` to \`i <= scores.length\`. The first invalid access uses exactly length. Inspect the current row and its own length. Do not reuse the first row’s width for every row. Test an empty array and a one-element array first.`,
};
