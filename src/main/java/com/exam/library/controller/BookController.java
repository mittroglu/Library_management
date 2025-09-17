package com.exam.library.controller;

import com.exam.library.entity.Book;
import com.exam.library.entity.Author;
import com.exam.library.service.BookService;
import com.exam.library.service.AuthorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = "*")
public class BookController {
    
    @Autowired
    private BookService bookService;
    
    @Autowired
    private AuthorService authorService;
    
    @GetMapping
    public List<Map<String, Object>> getAllBooks() {
        List<Book> books = bookService.getAllBooks();
        return books.stream().map(this::convertBookToMap).toList();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getBookById(@PathVariable Long id) {
        return bookService.getBookById(id)
                .map(book -> ResponseEntity.ok(convertBookToMap(book)))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createBook(@RequestBody Map<String, Object> bookData) {
        Long authorId = Long.valueOf(bookData.get("authorId").toString());
        
        return authorService.getAuthorById(authorId)
                .map(author -> {
                    Book book = new Book();
                    book.setTitle((String) bookData.get("title"));
                    book.setIsbn((String) bookData.get("isbn"));
                    book.setPublicationYear(Integer.valueOf(bookData.get("publicationYear").toString()));
                    book.setDescription((String) bookData.get("description"));
                    book.setGenre((String) bookData.get("genre"));
                    book.setRating(bookData.get("rating") != null ? Double.valueOf(bookData.get("rating").toString()) : null);
                    book.setPageCount(bookData.get("pageCount") != null ? Integer.valueOf(bookData.get("pageCount").toString()) : null);
                    book.setLanguage(bookData.get("language") != null ? (String) bookData.get("language") : "English");
                    book.setAvailable(bookData.get("available") != null ? (Boolean) bookData.get("available") : true);
                    book.setAuthor(author);
                    
                    Book savedBook = bookService.saveBook(book);
                    return ResponseEntity.status(HttpStatus.CREATED).body(convertBookToMap(savedBook));
                })
                .orElse(ResponseEntity.badRequest().build());
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateBook(@PathVariable Long id, @RequestBody Map<String, Object> bookData) {
        return bookService.getBookById(id)
                .map(existingBook -> {
                    Long authorId = Long.valueOf(bookData.get("authorId").toString());
                    return authorService.getAuthorById(authorId)
                            .map(author -> {
                                existingBook.setTitle((String) bookData.get("title"));
                                existingBook.setIsbn((String) bookData.get("isbn"));
                                existingBook.setPublicationYear(Integer.valueOf(bookData.get("publicationYear").toString()));
                                existingBook.setDescription((String) bookData.get("description"));
                                existingBook.setGenre((String) bookData.get("genre"));
                                existingBook.setRating(bookData.get("rating") != null ? Double.valueOf(bookData.get("rating").toString()) : null);
                                existingBook.setPageCount(bookData.get("pageCount") != null ? Integer.valueOf(bookData.get("pageCount").toString()) : null);
                                existingBook.setLanguage(bookData.get("language") != null ? (String) bookData.get("language") : "English");
                                existingBook.setAvailable(bookData.get("available") != null ? (Boolean) bookData.get("available") : true);
                                existingBook.setAuthor(author);
                                
                                Book updatedBook = bookService.updateBook(id, existingBook);
                                return ResponseEntity.ok(convertBookToMap(updatedBook));
                            })
                            .orElse(ResponseEntity.badRequest().build());
                })
                .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        if (bookService.getBookById(id).isPresent()) {
            bookService.deleteBook(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/search")
    public List<Map<String, Object>> searchBooks(@RequestParam String title) {
        List<Book> books = bookService.searchBooksByTitle(title);
        return books.stream().map(this::convertBookToMap).toList();
    }
    
    @GetMapping("/author/{authorId}")
    public List<Map<String, Object>> getBooksByAuthor(@PathVariable Long authorId) {
        List<Book> books = bookService.getBooksByAuthor(authorId);
        return books.stream().map(this::convertBookToMap).toList();
    }
    
    @GetMapping("/available")
    public List<Map<String, Object>> getAvailableBooks() {
        List<Book> books = bookService.getAvailableBooks();
        return books.stream().map(this::convertBookToMap).toList();
    }
    
    private Map<String, Object> convertBookToMap(Book book) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", book.getId());
        map.put("title", book.getTitle());
        map.put("isbn", book.getIsbn());
        map.put("publicationYear", book.getPublicationYear());
        map.put("description", book.getDescription());
        map.put("genre", book.getGenre());
        map.put("rating", book.getRating());
        map.put("pageCount", book.getPageCount());
        map.put("language", book.getLanguage());
        map.put("available", book.getAvailable());
        map.put("authorId", book.getAuthor().getId());
        map.put("authorName", book.getAuthor().getName());
        return map;
    }
}