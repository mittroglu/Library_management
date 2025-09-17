const API_BASE_URL = 'http://localhost:8080/api';

let currentSection = 'dashboard';
let currentTheme = 'light';
let allBooks = [];
let allAuthors = [];
let currentPage = { authors: 1, books: 1 };
const itemsPerPage = 10;

// Theme Management
function toggleTheme() {
    const body = document.body;
    const themeIcon = document.querySelector('.theme-icon');
    
    if (body.classList.contains('light-theme')) {
        body.classList.remove('light-theme');
        body.classList.add('dark-theme');
        themeIcon.textContent = '☀️';
        currentTheme = 'dark';
    } else {
        body.classList.remove('dark-theme');
        body.classList.add('light-theme');
        themeIcon.textContent = '🌙';
        currentTheme = 'light';
    }
    
    localStorage.setItem('theme', currentTheme);
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const body = document.body;
    const themeIcon = document.querySelector('.theme-icon');
    
    body.classList.remove('light-theme', 'dark-theme');
    body.classList.add(`${savedTheme}-theme`);
    themeIcon.textContent = savedTheme === 'light' ? '🌙' : '☀️';
    currentTheme = savedTheme;
}

// Section Management
function showSection(section) {
    currentSection = section;
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`).classList.add('active');
    
    if (section === 'dashboard') {
        loadStatistics();
    } else if (section === 'authors') {
        loadAuthors();
    } else {
        loadBooks();
        loadAuthorsForSelect();
    }
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Statistics Dashboard
async function loadStatistics() {
    try {
        const response = await fetch(`${API_BASE_URL}/statistics`);
        const stats = await response.json();
        
        document.getElementById('total-books').textContent = stats.totalBooks || 0;
        document.getElementById('total-authors').textContent = stats.totalAuthors || 0;
        document.getElementById('available-books').textContent = stats.availableBooks || 0;
        document.getElementById('avg-rating').textContent = stats.averageRating || 0.0;
        
        // Display top rated books
        const topRatedDiv = document.getElementById('top-rated-books');
        if (stats.topRatedBooks && stats.topRatedBooks.length > 0) {
            topRatedDiv.innerHTML = stats.topRatedBooks.map(book => `
                <div style="padding: 10px; border-bottom: 1px solid var(--border);">
                    <strong>${book.title}</strong> by ${book.authorName}<br>
                    <span class="rating">⭐ ${book.rating}</span>
                </div>
            `).join('');
        } else {
            topRatedDiv.innerHTML = '<p style="color: var(--text-secondary);">No rated books yet</p>';
        }
        
        // Display books by genre
        const genreDiv = document.getElementById('books-by-genre');
        if (stats.booksByGenre && Object.keys(stats.booksByGenre).length > 0) {
            genreDiv.innerHTML = Object.entries(stats.booksByGenre).map(([genre, count]) => `
                <div style="padding: 10px; border-bottom: 1px solid var(--border);">
                    <strong>${genre}:</strong> ${count} books
                </div>
            `).join('');
        } else {
            genreDiv.innerHTML = '<p style="color: var(--text-secondary);">No genre data available</p>';
        }
    } catch (error) {
        console.error('Failed to load statistics', error);
    }
}

async function refreshStatistics() {
    showNotification('Refreshing statistics...', 'info');
    await loadStatistics();
    showNotification('Statistics refreshed', 'success');
}

// Authors Management
async function loadAuthors() {
    try {
        const response = await fetch(`${API_BASE_URL}/authors`);
        allAuthors = await response.json();
        displayAuthors(allAuthors);
    } catch (error) {
        showNotification('Failed to load authors', 'error');
    }
}

function displayAuthors(authors, page = 1) {
    const tbody = document.getElementById('authors-tbody');
    tbody.innerHTML = '';
    
    // Pagination
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedAuthors = authors.slice(startIndex, endIndex);
    
    paginatedAuthors.forEach(author => {
        const bookCount = author.books ? author.books.length : 0;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${author.id}</td>
            <td>${author.name}</td>
            <td>${author.email || '-'}</td>
            <td>${author.biography ? author.biography.substring(0, 50) + '...' : '-'}</td>
            <td>${bookCount}</td>
            <td>
                <button class="btn btn-warning" onclick="editAuthor(${author.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteAuthor(${author.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    displayPagination('authors', authors.length, page);
}

// Books Management
async function loadBooks() {
    try {
        const response = await fetch(`${API_BASE_URL}/books`);
        allBooks = await response.json();
        displayBooks(allBooks);
    } catch (error) {
        showNotification('Failed to load books', 'error');
    }
}

function displayBooks(books, page = 1) {
    const tbody = document.getElementById('books-tbody');
    tbody.innerHTML = '';
    
    // Pagination
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedBooks = books.slice(startIndex, endIndex);
    
    paginatedBooks.forEach(book => {
        const row = document.createElement('tr');
        const availableBadge = book.available 
            ? '<span class="status-badge available">Available</span>'
            : '<span class="status-badge unavailable">Borrowed</span>';
        
        const rating = book.rating ? `⭐ ${book.rating}` : '-';
        
        row.innerHTML = `
            <td>${book.id}</td>
            <td>${book.title}</td>
            <td>${book.isbn}</td>
            <td>${book.authorName}</td>
            <td>${book.genre || '-'}</td>
            <td>${book.publicationYear || '-'}</td>
            <td class="rating">${rating}</td>
            <td>${availableBadge}</td>
            <td>
                <button class="btn btn-warning" onclick="editBook(${book.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteBook(${book.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    displayPagination('books', books.length, page);
}

// Pagination
function displayPagination(type, totalItems, currentPage) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginationDiv = document.getElementById(`${type}-pagination`);
    
    if (totalPages <= 1) {
        paginationDiv.innerHTML = '';
        return;
    }
    
    let html = '';
    html += `<button onclick="changePage('${type}', ${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Previous</button>`;
    html += `<span>Page ${currentPage} of ${totalPages}</span>`;
    html += `<button onclick="changePage('${type}', ${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>`;
    
    paginationDiv.innerHTML = html;
}

function changePage(type, page) {
    currentPage[type] = page;
    if (type === 'authors') {
        displayAuthors(allAuthors, page);
    } else {
        displayBooks(allBooks, page);
    }
}

// Filter Books
function filterBooks() {
    const genreFilter = document.getElementById('genre-filter').value;
    const availabilityFilter = document.getElementById('availability-filter').value;
    
    let filteredBooks = allBooks;
    
    if (genreFilter) {
        filteredBooks = filteredBooks.filter(book => book.genre === genreFilter);
    }
    
    if (availabilityFilter) {
        const isAvailable = availabilityFilter === 'true';
        filteredBooks = filteredBooks.filter(book => book.available === isAvailable);
    }
    
    displayBooks(filteredBooks);
}

// Load Authors for Select
async function loadAuthorsForSelect() {
    try {
        const response = await fetch(`${API_BASE_URL}/authors`);
        const authors = await response.json();
        const select = document.getElementById('book-author');
        
        select.innerHTML = '<option value="">Select an author</option>';
        authors.forEach(author => {
            const option = document.createElement('option');
            option.value = author.id;
            option.textContent = author.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load authors for select', error);
    }
}

// Form Management
function showAuthorForm() {
    document.getElementById('author-form').style.display = 'block';
    document.getElementById('author-form-title').textContent = 'Add New Author';
    document.getElementById('author-id').value = '';
    document.getElementById('author-name').value = '';
    document.getElementById('author-email').value = '';
    document.getElementById('author-biography').value = '';
}

function hideAuthorForm() {
    document.getElementById('author-form').style.display = 'none';
}

function showBookForm() {
    document.getElementById('book-form').style.display = 'block';
    document.getElementById('book-form-title').textContent = 'Add New Book';
    document.getElementById('book-id').value = '';
    document.getElementById('book-title').value = '';
    document.getElementById('book-isbn').value = '';
    document.getElementById('book-year').value = '';
    document.getElementById('book-genre').value = '';
    document.getElementById('book-author').value = '';
    document.getElementById('book-language').value = 'English';
    document.getElementById('book-pages').value = '';
    document.getElementById('book-rating').value = '';
    document.getElementById('book-description').value = '';
    document.getElementById('book-available').checked = true;
}

function hideBookForm() {
    document.getElementById('book-form').style.display = 'none';
}

// Save Author
async function saveAuthor(event) {
    event.preventDefault();
    
    const id = document.getElementById('author-id').value;
    const author = {
        name: document.getElementById('author-name').value,
        email: document.getElementById('author-email').value,
        biography: document.getElementById('author-biography').value
    };
    
    try {
        const url = id ? `${API_BASE_URL}/authors/${id}` : `${API_BASE_URL}/authors`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(author)
        });
        
        if (response.ok) {
            showNotification(id ? 'Author updated successfully' : 'Author created successfully', 'success');
            hideAuthorForm();
            loadAuthors();
        } else {
            showNotification('Failed to save author', 'error');
        }
    } catch (error) {
        showNotification('Failed to save author', 'error');
    }
}

// Save Book
async function saveBook(event) {
    event.preventDefault();
    
    const id = document.getElementById('book-id').value;
    const book = {
        title: document.getElementById('book-title').value,
        isbn: document.getElementById('book-isbn').value,
        publicationYear: parseInt(document.getElementById('book-year').value) || null,
        genre: document.getElementById('book-genre').value,
        authorId: document.getElementById('book-author').value,
        language: document.getElementById('book-language').value,
        pageCount: parseInt(document.getElementById('book-pages').value) || null,
        rating: parseFloat(document.getElementById('book-rating').value) || null,
        description: document.getElementById('book-description').value,
        available: document.getElementById('book-available').checked
    };
    
    try {
        const url = id ? `${API_BASE_URL}/books/${id}` : `${API_BASE_URL}/books`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(book)
        });
        
        if (response.ok) {
            showNotification(id ? 'Book updated successfully' : 'Book created successfully', 'success');
            hideBookForm();
            loadBooks();
            loadStatistics();
        } else {
            showNotification('Failed to save book', 'error');
        }
    } catch (error) {
        showNotification('Failed to save book', 'error');
    }
}

// Edit Functions
async function editAuthor(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/authors/${id}`);
        const author = await response.json();
        
        document.getElementById('author-form').style.display = 'block';
        document.getElementById('author-form-title').textContent = 'Edit Author';
        document.getElementById('author-id').value = author.id;
        document.getElementById('author-name').value = author.name;
        document.getElementById('author-email').value = author.email || '';
        document.getElementById('author-biography').value = author.biography || '';
    } catch (error) {
        showNotification('Failed to load author details', 'error');
    }
}

async function editBook(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/books/${id}`);
        const book = await response.json();
        
        await loadAuthorsForSelect();
        
        document.getElementById('book-form').style.display = 'block';
        document.getElementById('book-form-title').textContent = 'Edit Book';
        document.getElementById('book-id').value = book.id;
        document.getElementById('book-title').value = book.title;
        document.getElementById('book-isbn').value = book.isbn;
        document.getElementById('book-year').value = book.publicationYear || '';
        document.getElementById('book-genre').value = book.genre || '';
        document.getElementById('book-author').value = book.authorId;
        document.getElementById('book-language').value = book.language || 'English';
        document.getElementById('book-pages').value = book.pageCount || '';
        document.getElementById('book-rating').value = book.rating || '';
        document.getElementById('book-description').value = book.description || '';
        document.getElementById('book-available').checked = book.available;
    } catch (error) {
        showNotification('Failed to load book details', 'error');
    }
}

// Delete Functions
async function deleteAuthor(id) {
    if (!confirm('Are you sure you want to delete this author? All associated books will be deleted.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/authors/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Author deleted successfully', 'success');
            loadAuthors();
            loadStatistics();
        } else {
            showNotification('Failed to delete author', 'error');
        }
    } catch (error) {
        showNotification('Failed to delete author', 'error');
    }
}

async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/books/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Book deleted successfully', 'success');
            loadBooks();
            loadStatistics();
        } else {
            showNotification('Failed to delete book', 'error');
        }
    } catch (error) {
        showNotification('Failed to delete book', 'error');
    }
}

// Search Functions
async function searchAuthors() {
    const searchTerm = document.getElementById('author-search').value;
    
    if (!searchTerm) {
        loadAuthors();
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/authors/search?name=${encodeURIComponent(searchTerm)}`);
        const authors = await response.json();
        displayAuthors(authors);
    } catch (error) {
        showNotification('Search failed', 'error');
    }
}

async function searchBooks() {
    const searchTerm = document.getElementById('book-search').value;
    
    if (!searchTerm) {
        loadBooks();
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/books/search?title=${encodeURIComponent(searchTerm)}`);
        const books = await response.json();
        allBooks = books;
        filterBooks();
    } catch (error) {
        showNotification('Search failed', 'error');
    }
}

// Export to CSV Functions
function exportAuthorsToCSV() {
    const csvContent = [
        ['ID', 'Name', 'Email', 'Biography', 'Books Count'].join(','),
        ...allAuthors.map(author => [
            author.id,
            `"${author.name}"`,
            `"${author.email || ''}"`,
            `"${(author.biography || '').replace(/"/g, '""')}"`,
            author.books ? author.books.length : 0
        ].join(','))
    ].join('\n');
    
    downloadCSV(csvContent, 'authors.csv');
}

function exportBooksToCSV() {
    const csvContent = [
        ['ID', 'Title', 'ISBN', 'Author', 'Genre', 'Year', 'Rating', 'Pages', 'Language', 'Available'].join(','),
        ...allBooks.map(book => [
            book.id,
            `"${book.title}"`,
            `"${book.isbn}"`,
            `"${book.authorName}"`,
            `"${book.genre || ''}"`,
            book.publicationYear || '',
            book.rating || '',
            book.pageCount || '',
            `"${book.language || ''}"`,
            book.available ? 'Yes' : 'No'
        ].join(','))
    ].join('\n');
    
    downloadCSV(csvContent, 'books.csv');
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification(`Exported to ${filename}`, 'success');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    loadStatistics();
});