import java.util.*;

class TemplatesTest {
    public static void main(String[] args) {
        int[] sample = {1, 2, 2, 5};
        assert Templates.lowerBound(sample, 2) == 1;
        assert Templates.lowerBound(sample, 6) == 4;
        assert Templates.longestWindow(sample, 5) == 3;
        assert Templates.longestWindow(sample, 0) == 0;
        assert Arrays.equals(Templates.prefix(sample), new long[]{0,1,3,5,10});
        assert Templates.counts(sample).get(2) == 2;
        assert Arrays.equals(Templates.nextGreater(sample), new int[]{1,3,3,-1});
        assert Arrays.equals(Templates.bfs(List.of(List.of(1), List.of(0), List.of()),0), new int[]{0,1,-1});
        var weighted = List.<List<Templates.Edge>>of(
            List.of(new Templates.Edge(1, 8), new Templates.Edge(2, 1)),
            List.of(), List.of(new Templates.Edge(1, 2)), List.of());
        assert Arrays.equals(Templates.dijkstra(weighted,0), new long[]{0,3,1,Long.MAX_VALUE});
        var dsu = new Templates.DSU(3);
        assert dsu.join(0,1);
        assert dsu.join(1,2);
        assert !dsu.join(0,2);
        System.out.println("All eight templates passed.");
    }
}
