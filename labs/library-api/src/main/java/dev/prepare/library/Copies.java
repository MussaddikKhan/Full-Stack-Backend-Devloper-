package dev.prepare.library;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface Copies extends JpaRepository<BookCopy, Long> {
    // Ask the database to check and claim in the same statement.
    @Modifying(clearAutomatically = true)
    @Query("update BookCopy c set c.available = false where c.id = :id and c.available = true")
    int claim(@Param("id") long id);
}
