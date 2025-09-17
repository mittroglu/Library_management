# Library Management System

A Spring Boot application with MySQL database for managing library books and authors.

## Project Structure

- **Backend**: Spring Boot with REST API
- **Database**: MySQL/MariaDB with JPA/Hibernate
- **Frontend**: HTML, CSS, JavaScript (Vanilla)

## Features

- **Author Management**
  - Create, Read, Update, Delete authors
  - Search authors by name
  - View all books by an author

- **Book Management**
  - Create, Read, Update, Delete books
  - Search books by title
  - Track book availability
  - Associate books with authors (Many-to-One relationship)

## Database Schema

### Authors Table
- `id` (Primary Key)
- `name` (Required)
- `email` (Optional)
- `biography` (Optional)

### Books Table
- `id` (Primary Key)
- `title` (Required)
- `isbn` (Required, Unique)
- `publication_year` (Optional)
- `description` (Optional)
- `available` (Boolean)
- `author_id` (Foreign Key to Authors)

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+ or MariaDB
- Git

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone [your-github-repository-url]
   cd library-management
   ```

2. **Configure Database**
   - Create a MySQL database named `library_db`
   - Update credentials in `src/main/resources/application.properties`:
     ```properties
     spring.datasource.username=your_username
     spring.datasource.password=your_password
     ```

3. **Build the project**
   ```bash
   mvn clean install
   ```

4. **Run the application**
   ```bash
   mvn spring-boot:run
   ```

5. **Access the application**
   - Open browser and navigate to: `http://localhost:8080`
   - The frontend will be automatically served

## API Endpoints

### Authors
- `GET /api/authors` - Get all authors
- `GET /api/authors/{id}` - Get author by ID
- `POST /api/authors` - Create new author
- `PUT /api/authors/{id}` - Update author
- `DELETE /api/authors/{id}` - Delete author
- `GET /api/authors/search?name={name}` - Search authors

### Books
- `GET /api/books` - Get all books
- `GET /api/books/{id}` - Get book by ID
- `POST /api/books` - Create new book
- `PUT /api/books/{id}` - Update book
- `DELETE /api/books/{id}` - Delete book
- `GET /api/books/search?title={title}` - Search books
- `GET /api/books/author/{authorId}` - Get books by author
- `GET /api/books/available` - Get available books

## Technologies Used

- **Backend**: Spring Boot 3.2.0
- **Database**: MySQL/MariaDB
- **ORM**: Spring Data JPA/Hibernate
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Build Tool**: Maven

## Project Requirements Met

✅ Database with at least 2 tables in relation (Authors and Books)
✅ CRUD functionality over tables
✅ Frontend that enables CRUD operations
✅ Neat and well-styled frontend
✅ Backend using Spring Boot
✅ Database using MySQL/MariaDB
✅ Project ready for GitHub

## Author

[Your Name]
Final Exam Project - Programming Languages