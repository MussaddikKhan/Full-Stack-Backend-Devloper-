import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Run with: java LibraryLab.java
 * Requires a JDK 17 or later. No third-party dependencies.
 * This exercise demonstrates one JVM and one copy. It is not a database.
 */
public final class LibraryLab {
    private static final class UnsafeCopy {
        private volatile int copies = 1;
        private final CyclicBarrier bothRead = new CyclicBarrier(2);

        boolean borrow() throws Exception {
            int seen = copies;
            // Force the bad interleaving for this demonstration only.
            bothRead.await(5, TimeUnit.SECONDS);
            if (seen == 0) return false;
            copies = seen - 1;
            return true;
        }
    }

    private static final class LockedCopy {
        private int copies = 1;

        synchronized boolean borrow() {
            if (copies == 0) return false;
            copies--;
            return true;
        }
    }

    private static int approved(ExecutorService pool, Callable<Boolean> task)
            throws Exception {
        Future<Boolean> a = pool.submit(task);
        Future<Boolean> b = pool.submit(task);
        int wins = a.get(8, TimeUnit.SECONDS) ? 1 : 0;
        return wins + (b.get(8, TimeUnit.SECONDS) ? 1 : 0);
    }

    public static void main(String[] args) throws Exception {
        List<String> visits = List.of("Java", "SQL", "Java");
        Set<String> firstSeen = new LinkedHashSet<>(visits);
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (String title : visits) counts.merge(title, 1, Integer::sum);
        System.out.println("All visits: " + visits);
        System.out.println("Distinct titles: " + firstSeen);
        System.out.println("Visit counts: " + counts);
        var repeatVisits = counts.entrySet().stream()
                .filter(entry -> entry.getValue() > 1)
                .map(Map.Entry::getKey)
                .toList();
        System.out.println("Viewed twice or more: " + repeatVisits);

        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            var unsafe = new UnsafeCopy();
            var locked = new LockedCopy();
            var atomic = new AtomicInteger(1);
            int first = approved(pool, unsafe::borrow);
            int second = approved(pool, locked::borrow);
            int third = approved(pool, () -> atomic.compareAndSet(1, 0));
            System.out.println("Unsafe approvals: " + first + ", copies left: " + unsafe.copies);
            System.out.println("Locked approvals: " + second + ", copies left: " + locked.copies);
            System.out.println("Atomic approvals: " + third + ", copies left: " + atomic.get());
            if (first != 2 || second != 1 || third != 1)
                throw new AssertionError("Unexpected approval counts");
        } finally {
            pool.shutdownNow();
        }
    }
}
