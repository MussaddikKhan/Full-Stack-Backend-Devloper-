package dev.prepare.exercises;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.aopalliance.intercept.MethodInterceptor;
import org.junit.jupiter.api.Test;
import org.springframework.aop.framework.ProxyFactory;
import org.springframework.beans.factory.NoUniqueBeanDefinitionException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;

import static org.junit.jupiter.api.Assertions.*;

class CoreTest {
    interface Catalog {
        String title(long id);
    }

    record Desk(Catalog catalog) {
        String label(long id) {
            return id + " — " + catalog.title(id);
        }
    }

    @Test
    void manualWiring() {
        Catalog fake = id -> "Dune";
        Desk desk = new Desk(fake);
        assertEquals("7 — Dune", desk.label(7));
    }

    @Configuration(proxyBeanMethods = false)
    static class DeskConfig {
        @Bean Catalog catalog() { return id -> "Dune"; }
        @Bean Desk desk(Catalog catalog) { return new Desk(catalog); }
    }

    @Test
    void wiredBySpring() {
        try (var context = new AnnotationConfigApplicationContext(DeskConfig.class)) {
            Desk desk = context.getBean(Desk.class);
            assertEquals("7 — Dune", desk.label(7));
            assertSame(context.getBean(Catalog.class), desk.catalog());
            assertSame(desk, context.getBean(Desk.class));
        }
    }

    @Configuration(proxyBeanMethods = false)
    static class Choices {
        @Bean Catalog local() { return id -> "Dune"; }
        @Bean Catalog archive() { return id -> "Original edition"; }
        @Bean Desk desk(@Qualifier("local") Catalog catalog) {
            return new Desk(catalog);
        }
    }

    @Test
    void choosingACatalog() {
        try (var context = new AnnotationConfigApplicationContext(Choices.class)) {
            assertThrows(NoUniqueBeanDefinitionException.class,
                    () -> context.getBean(Catalog.class));
            assertEquals("7 — Dune", context.getBean(Desk.class).label(7));
        }
    }

    @Test
    void explicitRegistration() {
        try (var context = new AnnotationConfigApplicationContext()) {
            context.registerBean(Catalog.class, () -> id -> "Dune");
            context.register(Desk.class);
            context.refresh();
            assertSame(context.getBean(Catalog.class), context.getBean(Desk.class).catalog());
        }
    }

    static class Index {
        final List<String> events = new ArrayList<>();
        Index() { events.add("created"); }
        @PostConstruct void start() { events.add("ready"); }
        @PreDestroy void stop() { events.add("closed"); }
    }

    @Test
    void lifecycle() {
        Index index;
        try (var context = new AnnotationConfigApplicationContext(Index.class)) {
            index = context.getBean(Index.class);
            assertEquals(List.of("created", "ready"), index.events);
        }
        assertEquals(List.of("created", "ready", "closed"), index.events);
    }

    @Scope("prototype")
    static class Ticket {}

    record Printer(Ticket fixed, ObjectProvider<Ticket> tickets) {}

    @Test
    void prototypeInSingleton() {
        try (var context = new AnnotationConfigApplicationContext(Ticket.class, Printer.class)) {
            Printer printer = context.getBean(Printer.class);
            assertSame(printer, context.getBean(Printer.class));
            assertSame(printer.fixed(), printer.fixed());
            assertNotSame(printer.tickets().getObject(), printer.tickets().getObject());
        }
    }

    interface Labels {
        String single();
        String pair();
    }

    static class PaperLabels implements Labels {
        public String single() { return "A"; }
        public String pair() { return single() + single(); }
    }

    @Test
    void proxyBoundary() {
        var calls = new AtomicInteger();
        var factory = new ProxyFactory(new PaperLabels());
        factory.addAdvice((MethodInterceptor) call -> {
            calls.incrementAndGet();
            return call.proceed();
        });
        Labels labels = (Labels) factory.getProxy();
        assertEquals("AA", labels.pair());
        assertEquals(1, calls.get());
        labels.single();
        assertEquals(2, calls.get());
    }
}
