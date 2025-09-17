package com.exam.library.controller;

import com.exam.library.service.AuthorService;
import com.exam.library.service.BookService;
import com.exam.library.entity.Book;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/statistics")
@CrossOrigin(origins = "*")
public class StatisticsController {
    
    @Autowired
    private BookService bookService;
    
    @Autowired
    private AuthorService authorService;
    
    @GetMapping
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        List<Book> allBooks = bookService.getAllBooks();
        
        stats.put("totalBooks", allBooks.size());
        stats.put("totalAuthors", authorService.getAllAuthors().size());
        stats.put("availableBooks", allBooks.stream().filter(Book::getAvailable).count());
        stats.put("borrowedBooks", allBooks.stream().filter(b -> !b.getAvailable()).count());
        
        // Average rating
        double avgRating = allBooks.stream()
            .filter(b -> b.getRating() != null)
            .mapToDouble(Book::getRating)
            .average()
            .orElse(0.0);
        stats.put("averageRating", Math.round(avgRating * 10) / 10.0);
        
        // Books by genre
        Map<String, Long> booksByGenre = allBooks.stream()
            .filter(b -> b.getGenre() != null)
            .collect(Collectors.groupingBy(Book::getGenre, Collectors.counting()));
        stats.put("booksByGenre", booksByGenre);
        
        // Books by language
        Map<String, Long> booksByLanguage = allBooks.stream()
            .filter(b -> b.getLanguage() != null)
            .collect(Collectors.groupingBy(Book::getLanguage, Collectors.counting()));
        stats.put("booksByLanguage", booksByLanguage);
        
        // Top rated books
        List<Map<String, Object>> topRatedBooks = allBooks.stream()
            .filter(b -> b.getRating() != null)
            .sorted((a, b) -> b.getRating().compareTo(a.getRating()))
            .limit(5)
            .map(book -> {
                Map<String, Object> bookMap = new HashMap<>();
                bookMap.put("title", book.getTitle());
                bookMap.put("rating", book.getRating());
                bookMap.put("authorName", book.getAuthor().getName());
                return bookMap;
            })
            .collect(Collectors.toList());
        stats.put("topRatedBooks", topRatedBooks);
        
        return stats;
    }
}