import java.util.*;

// Java 17. All graph vertices are zero-based.
public final class Templates {
    // Lower bound
    // Sorted array. Returns the first index with value >= target, or a.length.
    static int lowerBound(int[] a, int target) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    // Sliding window
    // Longest contiguous sum <= limit. Values and limit must be non-negative.
    static int longestWindow(int[] a, long limit) {
        int left = 0, best = 0;
        long sum = 0;
        for (int right = 0; right < a.length; right++) {
            sum += a[right];
            while (sum > limit) sum -= a[left++];
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    // Prefix sums
    // Half-open range sum [l, r) is prefix[r] - prefix[l].
    static long[] prefix(int[] a) {
        long[] sums = new long[a.length + 1];
        for (int i = 0; i < a.length; i++) sums[i + 1] = sums[i] + a[i];
        return sums;
    }

    // Frequency map
    // Counts occurrences of each integer.
    static Map<Integer, Integer> counts(int[] a) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : a) freq.merge(x, 1, Integer::sum);
        return freq;
    }

    // Monotonic stack
    // Next strictly greater index to the right. -1 means none.
    static int[] nextGreater(int[] a) {
        Deque<Integer> stack = new ArrayDeque<>();
        int[] result = new int[a.length];
        Arrays.fill(result, -1);
        for (int i = 0; i < a.length; i++) {
            while (!stack.isEmpty() && a[stack.peek()] < a[i]) {
                result[stack.pop()] = i;
            }
            stack.push(i);
        }
        return result;
    }

    // BFS
    // Shortest unweighted distance from start. -1 means unreachable.
    static int[] bfs(List<List<Integer>> g, int start) {
        int[] d = new int[g.size()];
        Arrays.fill(d, -1);
        Queue<Integer> q = new ArrayDeque<>();
        d[start] = 0;
        q.add(start);
        while (!q.isEmpty()) {
            int u = q.remove();
            for (int v : g.get(u)) {
                if (d[v] != -1) continue;
                d[v] = d[u] + 1;
                q.add(v);
            }
        }
        return d;
    }

    // Dijkstra
    // Non-negative edge weights. Long.MAX_VALUE means unreachable.
    record Edge(int to, int cost) {}
    record Step(int node, long distance) {}
    static long[] dijkstra(List<List<Edge>> g, int start) {
        long[] d = new long[g.size()];
        Arrays.fill(d, Long.MAX_VALUE);
        var pq = new PriorityQueue<>(Comparator.comparingLong(Step::distance));
        d[start] = 0;
        pq.add(new Step(start, 0));
        while (!pq.isEmpty()) {
            var cur = pq.remove();
            if (cur.distance() != d[cur.node()]) continue;
            for (var edge : g.get(cur.node())) {
                long next = cur.distance() + edge.cost();
                if (next >= d[edge.to()]) continue;
                d[edge.to()] = next;
                pq.add(new Step(edge.to(), next));
            }
        }
        return d;
    }

    // Union find
    // Union by size with path compression. join returns false for a redundant edge.
    static class DSU {
        final int[] parent, size;
        DSU(int n) {
            parent = new int[n];
            size = new int[n];
            Arrays.fill(size, 1);
            for (int i = 0; i < n; i++) parent[i] = i;
        }
        int find(int x) {
            while (x != parent[x]) {
                parent[x] = parent[parent[x]];
                x = parent[x];
            }
            return x;
        }
        boolean join(int a, int b) {
            int x = find(a), y = find(b);
            if (x == y) return false;
            if (size[x] < size[y]) { int tmp = x; x = y; y = tmp; }
            parent[y] = x;
            size[x] += size[y];
            return true;
        }
    }
}
