package dev.prepare.library;

import jakarta.persistence.*;
import java.util.*;
import org.hibernate.Hibernate;
import org.hibernate.LazyInitializationException;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = {
        "spring.jpa.properties.hibernate.generate_statistics=true",
        "logging.level.org.hibernate.engine.internal.StatisticalLoggingSessionEventListener=OFF"
})
class PersistenceTest {
    @PersistenceContext EntityManager em;
    @Autowired EntityManagerFactory factory;

    enum Category { GENERAL, REFERENCE }

    @Converter
    public static class CategoryCode implements AttributeConverter<Category, String> {
        public String convertToDatabaseColumn(Category value) {
            if (value == null) return null;
            return switch (value) {
                case GENERAL -> "G";
                case REFERENCE -> "R";
            };
        }

        public Category convertToEntityAttribute(String code) {
            if (code == null) return null;
            return switch (code) {
                case "G" -> Category.GENERAL;
                case "R" -> Category.REFERENCE;
                default -> throw new IllegalArgumentException("Unknown category");
            };
        }
    }

    @Entity(name = "Shelf")
    @Table(name = "shelves")
    static class Shelf {
        @Id @GeneratedValue Long id;
        @Version Long revision;
        String name;
        @Convert(converter = CategoryCode.class)
        @Column(name = "category_code", length = 1)
        Category category = Category.GENERAL;

        @OneToMany(mappedBy = "shelf", cascade = CascadeType.PERSIST, orphanRemoval = true)
        List<Volume> books = new ArrayList<>();

        protected Shelf() {}
        Shelf(String name) { this.name = name; }
        void add(String title) {
            Volume book = new Volume();
            book.title = title;
            book.shelf = this;
            books.add(book);
        }
    }

    @Entity(name = "Volume")
    static class Volume {
        @Id @GeneratedValue Long id;
        @ManyToOne(fetch = FetchType.LAZY, optional = false) Shelf shelf;
        String title;
        protected Volume() {}
    }

    Shelf seed(String name) {
        Shelf shelf = new Shelf(name);
        shelf.add("Dune");
        em.persist(shelf);
        em.flush();
        em.clear();
        return shelf;
    }

    @Test
    void stableCode() {
        Long id = seed("A").id;
        var raw = em.createNativeQuery("select category_code from shelves where id = ?1", String.class)
                .setParameter(1, id).getSingleResult();
        assertEquals("G", raw);
        assertEquals(Category.GENERAL, em.find(Shelf.class, id).category);
        assertThrows(IllegalArgumentException.class,
                () -> new CategoryCode().convertToEntityAttribute("X"));
    }

    @Test
    void identityAndMerge() {
        Shelf original = seed("A");
        assertFalse(em.contains(original));
        original.name = "B";
        Shelf managed = em.merge(original);
        assertNotSame(original, managed);
        assertSame(managed, em.find(Shelf.class, original.id));
        original.name = "C";
        em.flush();
        em.clear();
        assertEquals("B", em.find(Shelf.class, original.id).name);
    }

    @Test
    void refreshAndFlush() {
        Long id = seed("A").id;
        Shelf managed = em.find(Shelf.class, id);
        managed.name = "B";
        em.refresh(managed);
        assertEquals("A", managed.name);
        managed.name = "C";
        em.flush();
        em.clear();
        assertEquals("C", em.find(Shelf.class, id).name);
    }

    @Test
    void orphanRemoval() {
        Shelf parent = em.find(Shelf.class, seed("A").id);
        Volume removed = parent.books.remove(0);
        removed.shelf = null;
        em.flush();
        em.clear();
        assertNull(em.find(Volume.class, removed.id));
        assertNotNull(em.find(Shelf.class, parent.id));
    }

    @Test
    void lazyBoundary() {
        Shelf parent = em.find(Shelf.class, seed("A").id);
        assertFalse(Hibernate.isInitialized(parent.books));
        em.clear();
        assertThrows(LazyInitializationException.class, () -> parent.books.size());
    }

    @Test
    void queryCount() {
        seed("A");
        seed("B");
        seed("C");
        Statistics stats = factory.unwrap(SessionFactory.class).getStatistics();
        stats.clear();
        List<Shelf> first = em.createQuery("select s from Shelf s", Shelf.class).getResultList();
        assertEquals(3, first.stream().mapToInt(s -> s.books.size()).sum());
        assertEquals(4, stats.getPrepareStatementCount());

        em.clear();
        stats.clear();
        var second = em.createQuery("select s from Shelf s left join fetch s.books", Shelf.class)
                .getResultList();
        assertEquals(3, second.stream().mapToInt(s -> s.books.size()).sum());
        assertEquals(1, stats.getPrepareStatementCount());
    }

    @Test
    void pageThenFetch() {
        seed("A");
        seed("B");
        seed("C");
        var ids = em.createQuery("select s.id from Shelf s order by s.name, s.id", Long.class)
                .setMaxResults(2).getResultList();
        var shelves = em.createQuery("""
                select s from Shelf s left join fetch s.books
                where s.id in :ids order by s.name, s.id
                """, Shelf.class).setParameter("ids", ids).getResultList();
        assertEquals(List.of("A", "B"), shelves.stream().map(s -> s.name).toList());
        assertTrue(Hibernate.isInitialized(shelves.get(0).books));
    }

    @Test
    void criteriaProjection() {
        seed("A");
        seed("B");
        var builder = em.getCriteriaBuilder();
        var query = builder.createQuery(String.class);
        var shelf = query.from(Shelf.class);
        query.select(shelf.get("name")).where(builder.equal(shelf.get("name"), "B"));
        assertEquals(List.of("B"), em.createQuery(query).getResultList());
    }

    @Test
    void bulkUpdate() {
        Long id = seed("A").id;
        Shelf cached = em.find(Shelf.class, id);
        int count = em.createQuery("update Shelf s set s.name = :name where s.id = :id")
                .setParameter("name", "B").setParameter("id", id).executeUpdate();
        assertEquals(1, count);
        assertEquals("A", em.find(Shelf.class, id).name);
        em.refresh(cached);
        assertEquals("B", cached.name);
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void lostUpdateDetected() {
        try (EntityManager a = factory.createEntityManager();
             EntityManager b = factory.createEntityManager()) {
            Shelf original = new Shelf("A");
            a.getTransaction().begin();
            a.persist(original);
            a.getTransaction().commit();
            a.clear();
            try {
                a.getTransaction().begin();
                b.getTransaction().begin();
                Shelf first = a.find(Shelf.class, original.id);
                Shelf second = b.find(Shelf.class, original.id);
                first.name = "B";
                a.getTransaction().commit();
                second.name = "C";
                assertThrows(OptimisticLockException.class, b::flush);
            } finally {
                if (b.getTransaction().isActive()) b.getTransaction().rollback();
                if (a.getTransaction().isActive()) a.getTransaction().rollback();
                a.clear();
                a.getTransaction().begin();
                a.remove(a.find(Shelf.class, original.id));
                a.getTransaction().commit();
            }
        }
    }
}
