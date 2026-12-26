package dev.prepare.exercises;

import java.util.concurrent.*;
import org.junit.jupiter.api.Test;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.*;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.*;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import static org.junit.jupiter.api.Assertions.*;

class OperationsTest {
    @Configuration(proxyBeanMethods = false)
    @EnableCaching
    static class Config {
        @Bean CacheManager cacheManager() { return new ConcurrentMapCacheManager("titles"); }
        @Bean Titles titles() { return new Titles(); }
    }

    static class Titles {
        private int reads;
        @Cacheable("titles")
        public String find(long id) {
            reads++;
            return "Book " + id;
        }

        @CacheEvict("titles")
        public void invalidate(long id) {}

        public int reads() { return reads; }
    }

    @Test
    void cacheKey() {
        try (var context = new AnnotationConfigApplicationContext(Config.class)) {
            Titles titles = context.getBean(Titles.class);
            titles.find(7);
            titles.find(7);
            assertEquals(1, titles.reads());
            titles.invalidate(7);
            titles.find(7);
            assertEquals(2, titles.reads());
        }
    }

    @Test
    void boundedExecutor() throws Exception {
        var pool = new ThreadPoolTaskExecutor();
        pool.setCorePoolSize(1);
        pool.setMaxPoolSize(1);
        pool.setQueueCapacity(1);
        pool.initialize();
        CountDownLatch started = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        try {
            var first = pool.submit(() -> {
                started.countDown();
                return release.await(10, TimeUnit.SECONDS);
            });
            assertTrue(started.await(5, TimeUnit.SECONDS));
            var queued = pool.submit(() -> "second");
            assertThrows(TaskRejectedException.class, () -> pool.execute(() -> {}));
            release.countDown();
            assertTrue(first.get(5, TimeUnit.SECONDS));
            assertEquals("second", queued.get(5, TimeUnit.SECONDS));
        } finally {
            release.countDown();
            pool.shutdown();
        }
    }
}
