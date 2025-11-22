// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const resultsContainer = document.getElementById('results-container');
const resultsTitle = document.getElementById('results-title');
const loadingIndicator = document.getElementById('loading');
const noResults = document.getElementById('no-results');

// Google Books API base URL
const API_BASE_URL = 'https://www.googleapis.com/books/v1/volumes';

// Search function
async function searchBooks(query) {
    if (!query.trim()) {
        alert('Please enter a search term');
        return;
    }

    // Show loading indicator
    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            displayResults(data.items);
        } else {
            showNoResults();
        }
    } catch (error) {
        console.error('Error fetching books:', error);
        hideLoading();
        alert('An error occurred while searching for books. Please try again.');
    }
}

// Display search results
function displayResults(books) {
    resultsContainer.innerHTML = '';

    // Show results title
    resultsTitle.classList.remove('d-none');

    books.forEach(book => {
        const bookItem = createBookElement(book);
        resultsContainer.appendChild(bookItem);
    });

    hideLoading();
}

// Create book element
function createBookElement(book) {
    const bookDiv = document.createElement('div');
    bookDiv.className = 'col-md-6 col-lg-4 mb-4';

    const bookInfo = book.volumeInfo;

    // Get book cover image (prefer larger images over smaller ones)
    const thumbnail = bookInfo.imageLinks
        ? bookInfo.imageLinks.extraLarge || bookInfo.imageLinks.large || bookInfo.imageLinks.medium || bookInfo.imageLinks.small || bookInfo.imageLinks.thumbnail || bookInfo.imageLinks.smallThumbnail || bookInfo.imageLinks.mediumThumbnail
        : 'https://via.placeholder.com/150x225?text=No+Cover';

    // Get book description (shortened if too long)
    let description = bookInfo.description || 'No description available';
    if (description.length > 150) {
        description = description.substring(0, 150) + '...';
    }

    // Get authors
    const authors = bookInfo.authors ? bookInfo.authors.join(', ') : 'Unknown Author';

    // Get published date
    const publishedDate = bookInfo.publishedDate || 'Unknown Date';

    // Get page count
    const pageCount = bookInfo.pageCount ? `${bookInfo.pageCount} pages` : 'Page count unknown';

    // Get average rating
    const averageRating = bookInfo.averageRating ? `★ ${bookInfo.averageRating}/5 (${bookInfo.ratingsCount || 0} ratings)` : 'No ratings';

    bookDiv.innerHTML = `
        <div class="card h-100 book-card">
            <img src="${thumbnail}" class="card-img-top book-cover" alt="${bookInfo.title}">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${bookInfo.title}</h5>
                <p class="card-text text-muted">by ${authors}</p>
                <p class="card-text">${description}</p>
                <div class="mt-auto">
                    <p class="card-text">
                        <small class="text-muted">
                            <i class="fas fa-calendar-alt"></i> ${publishedDate} |
                            <i class="fas fa-book"></i> ${pageCount}
                        </small>
                    </p>
                    <p class="card-text">
                        <small class="text-muted">
                            <i class="fas fa-star"></i> ${averageRating}
                        </small>
                    </p>
                    <a href="${bookInfo.previewLink || '#'}" target="_blank" class="btn btn-outline-primary mt-2 w-100">
                        View Details
                    </a>
                </div>
            </div>
        </div>
    `;

    return bookDiv;
}

// Show loading indicator
function showLoading() {
    loadingIndicator.classList.remove('d-none');
    resultsContainer.classList.add('d-none');
    noResults.classList.add('d-none');
    resultsTitle.classList.add('d-none');
}

// Hide loading indicator
function hideLoading() {
    loadingIndicator.classList.add('d-none');
    resultsContainer.classList.remove('d-none');
}

// Show no results message
function showNoResults() {
    noResults.classList.remove('d-none');
    resultsContainer.classList.add('d-none');
    resultsTitle.classList.add('d-none');
    hideLoading();
}

// Event listeners
searchBtn.addEventListener('click', () => {
    const query = searchInput.value;
    searchBooks(query);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value;
        searchBooks(query);
    }
});

// Initial empty state
resultsTitle.classList.add('d-none');

// Load popular books when page loads
window.addEventListener('DOMContentLoaded', () => {
    // Set default popular books to display on page load
    const defaultBooks = [
        { title: "Vera, una historia de amor", author: "Juan del Val" },
        { title: "Cuando el viento hable", author: "Ángela Banzas" },
        { title: "El último secreto", author: "Dan Brown" },
        { title: "La caza del ejecutor", author: "Vicente Vallés" },
        { title: "Está lloviendo y te quiero", author: "Antonio Mercero" },
        { title: "Por si un día volvemos", author: "María Dueñas" },
        { title: "No le dejes entrar", author: "Lisa Jewell" },
        { title: "El plan maestro", author: "Javier Sierra" },
        { title: "Venganza", author: "Carme Chaparro" }
    ];

    displayDefaultBooks(defaultBooks);
});

// Function to display default books
async function displayDefaultBooks(books) {
    resultsContainer.innerHTML = '';
    resultsTitle.textContent = 'Popular Books';
    resultsTitle.classList.remove('d-none');

    for (const book of books) {
        // Fetch book details from Google Books API to get cover images
        try {
            const response = await fetch(`${API_BASE_URL}?q=intitle:${encodeURIComponent(book.title)}+inauthor:${encodeURIComponent(book.author)}`);
            const data = await response.json();

            if (data.items && data.items.length > 0) {
                const bookInfo = data.items[0].volumeInfo;

                // Get book cover image (prefer larger images over smaller ones)
                const thumbnail = bookInfo.imageLinks
                    ? bookInfo.imageLinks.extraLarge || bookInfo.imageLinks.large || bookInfo.imageLinks.medium || bookInfo.imageLinks.small || bookInfo.imageLinks.thumbnail || bookInfo.imageLinks.smallThumbnail || bookInfo.imageLinks.mediumThumbnail
                    : 'https://via.placeholder.com/150x225/4361ee/FFFFFF?text=No+Cover';

                // Get description
                const description = bookInfo.description ? bookInfo.description.substring(0, 150) + '...' : 'No description available';

                // Get authors
                const authors = bookInfo.authors ? bookInfo.authors.join(', ') : book.author;

                // Get published date
                const publishedDate = bookInfo.publishedDate || 'Unknown Date';

                // Get page count
                const pageCount = bookInfo.pageCount ? `${bookInfo.pageCount} pages` : 'Page count unknown';

                // Get average rating
                const averageRating = bookInfo.averageRating ? `★ ${bookInfo.averageRating}/5 (${bookInfo.ratingsCount || 0} ratings)` : 'No ratings';

                const bookDiv = document.createElement('div');
                bookDiv.className = 'col-md-6 col-lg-4 mb-4';

                bookDiv.innerHTML = `
                    <div class="card h-100 book-card">
                        <img src="${thumbnail}" class="card-img-top book-cover" alt="${bookInfo.title}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${bookInfo.title}</h5>
                            <p class="card-text text-muted">by ${authors}</p>
                            <p class="card-text">${description}</p>
                            <div class="mt-auto">
                                <p class="card-text">
                                    <small class="text-muted">
                                        <i class="fas fa-calendar-alt"></i> ${publishedDate} |
                                        <i class="fas fa-book"></i> ${pageCount}
                                    </small>
                                </p>
                                <p class="card-text">
                                    <small class="text-muted">
                                        <i class="fas fa-star"></i> ${averageRating}
                                    </small>
                                </p>
                                <a href="${bookInfo.previewLink || '#'}" target="_blank" class="btn btn-outline-primary mt-2 w-100">
                                    View Details
                                </a>
                            </div>
                        </div>
                    </div>
                `;

                resultsContainer.appendChild(bookDiv);
            } else {
                // If book not found, use placeholder
                const bookDiv = document.createElement('div');
                bookDiv.className = 'col-md-6 col-lg-4 mb-4';

                bookDiv.innerHTML = `
                    <div class="card h-100 book-card">
                        <img src="https://via.placeholder.com/150x225/4361ee/FFFFFF?text=No+Cover" class="card-img-top book-cover" alt="${book.title}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${book.title}</h5>
                            <p class="card-text text-muted">by ${book.author}</p>
                            <p class="card-text">Popular book in our collection.</p>
                            <div class="mt-auto">
                                <p class="card-text">
                                    <small class="text-muted">
                                        <i class="fas fa-star"></i> ★★★★★
                                    </small>
                                </p>
                                <button class="btn btn-outline-primary mt-2 w-100 search-by-title" data-title="${book.title}">
                                    Search Details
                                </button>
                            </div>
                        </div>
                    </div>
                `;

                resultsContainer.appendChild(bookDiv);
            }
        } catch (error) {
            console.error('Error fetching book details:', error);

            // If API request fails, use placeholder
            const bookDiv = document.createElement('div');
            bookDiv.className = 'col-md-6 col-lg-4 mb-4';

            bookDiv.innerHTML = `
                <div class="card h-100 book-card">
                    <img src="https://via.placeholder.com/150x225/4361ee/FFFFFF?text=No+Cover" class="card-img-top book-cover" alt="${book.title}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${book.title}</h5>
                        <p class="card-text text-muted">by ${book.author}</p>
                        <p class="card-text">Popular book in our collection.</p>
                        <div class="mt-auto">
                            <p class="card-text">
                                <small class="text-muted">
                                    <i class="fas fa-star"></i> ★★★★★
                                </small>
                            </p>
                            <button class="btn btn-outline-primary mt-2 w-100 search-by-title" data-title="${book.title}">
                                Search Details
                            </button>
                        </div>
                    </div>
                </div>
            `;

            resultsContainer.appendChild(bookDiv);
        }
    }

    // Add event listeners to the search-by-title buttons
    document.querySelectorAll('.search-by-title').forEach(button => {
        button.addEventListener('click', function() {
            const title = this.getAttribute('data-title');
            searchInput.value = title;
            searchBooks(title);
        });
    });
}