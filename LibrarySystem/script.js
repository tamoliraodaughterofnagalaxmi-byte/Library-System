// --- DOM SELECTORS ---
const mainTitle = document.getElementById("main-title");
const toggleButton = document.getElementById("toggle-form-btn");
const formContainer = document.getElementById("form-container");
const titleInput = document.getElementById("input-title");
const authorInput = document.getElementById("input-author");
const bookConfirmButton = document.getElementById("add-book-confirm");
const bookGrid = document.getElementById("book-grid");

// --- STATE ---
let books = [];
let currentBorrower = null;

// --- LOCALSTORAGE ---
function saveToLocalStorage() {
    localStorage.setItem("libraryBooks", JSON.stringify(books));
}

function loadFromLocalStorage() {
    const stored = localStorage.getItem("libraryBooks");
    if(stored){
        books = JSON.parse(stored);
    } else {
        // First visit — read from existing HTML cards
        document.querySelectorAll(".book-card").forEach(card => {
            books.push({
                id: Date.now() + Math.random(),
                title: card.querySelector(".book-title").textContent,
                author: card.querySelector(".book-author").textContent.replace("Author: ", ""),
                borrowedBy: null
            });
        });
        saveToLocalStorage();
    }
}

// --- RENDER ---
function renderBooks() {
    bookGrid.innerHTML = "";
    if(books.length === 0){
        bookGrid.innerHTML = "No books found";
        return;
    }
    books.forEach(book => {
        const card = document.createElement("div");
        card.className = "book-card";
        card.dataset.id = book.id;
        const status = book.borrowedBy 
            ? `Status: Borrowed by ${book.borrowedBy}` 
            : "Status: Available";
        const isDisabled = currentBorrower && !book.borrowedBy;
        card.innerHTML = `
            <h3 class="book-title">${book.title}</h3>
            <p class="book-author">Author: ${book.author}</p>
            <p class="book-status">${status}</p>
            <div class="card-buttons">
                <button class="action-btn" 
                    data-action="${book.borrowedBy ? 'return' : isDisabled ? 'disabled' : 'borrow'}">
                    ${book.borrowedBy ? "Return" : isDisabled ? "Download" : "Borrow"}
                </button>
                <button class="remove-btn" data-action="remove">Remove</button>
            </div>
        `;
        bookGrid.appendChild(card);
    });
}

// --- TOGGLE FORM ---
function toggleForm() {
    formContainer.classList.toggle("hidden");
    toggleButton.textContent = formContainer.classList.contains("hidden") 
        ? "Add New Book" 
        : "Hide Form";
}

// --- ADD BOOK ---
function addBook() {
    const titleVal = titleInput.value.trim();
    const authorVal = authorInput.value.trim();
    if(titleVal === "" || authorVal === "") return;
    const newBook = {
        id: Date.now(),
        title: titleVal,
        author: authorVal,
        borrowedBy: null
    };
    books.push(newBook);
    titleInput.value = "";
    authorInput.value = "";
    toggleForm();
    saveToLocalStorage();
    renderBooks();
}

// --- HANDLE BORROW ---
function handleBorrow(button) {
    const name = prompt("Enter your name to borrow this book:");
    if(!name) return;
    const id = Number(button.closest(".book-card").dataset.id);
    currentBorrower = name;
    mainTitle.textContent = "Welcome " + name;
    books = books.map(book => {
        if(book.id === id){
            return { ...book, borrowedBy: name };
        }
        return book;
    });
    saveToLocalStorage();
    renderBooks();
}

// --- HANDLE RETURN ---
function handleReturn() {
    currentBorrower = null;
    mainTitle.textContent = "Simple Library System";
    books = books.map(book => ({ ...book, borrowedBy: null }));
    saveToLocalStorage();
    renderBooks();
}

// --- HANDLE REMOVE ---
function handleRemove(button) {
    const isConfirmed = confirm("Are you sure you want to remove this book?");
    if(isConfirmed){
        const id = Number(button.closest(".book-card").dataset.id);
        books = books.filter(book => book.id !== id);
        saveToLocalStorage();
        renderBooks();
    }
}

// --- EVENT LISTENERS ---
toggleButton.addEventListener("click", toggleForm);

bookConfirmButton.addEventListener("click", addBook);

bookGrid.addEventListener("click", (e) => {
    const action = e.target.dataset.action;
    if(action === "borrow"){
        handleBorrow(e.target);
    }
    else if(action === "return"){
        handleReturn();
    }
    else if(action === "remove"){
        handleRemove(e.target);
    }
});

// --- INIT ---
loadFromLocalStorage();
renderBooks();





  
   