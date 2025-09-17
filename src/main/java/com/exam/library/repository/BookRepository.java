package com.exam.library.repository;

import com.exam.library.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByTitleContainingIgnoreCase(String title);
    Book findByIsbn(String isbn);
    List<Book> findByAuthorId(Long authorId);
    List<Book> findByAvailable(Boolean available);
}