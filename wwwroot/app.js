// CONFIGURAR API
const API_BASE_URL = 'http://localhost:5096/api/books';

let allBooks = [];
let isEditing = false;

// INICIALIZAR APLICACAO
document.addEventListener('DOMContentLoaded', function() {
    loadBooks();
    setupFormSubmit();
    setupSearch();
});

// CONFIGURAR FORMULARIO
function setupFormSubmit() {
    document.getElementById('bookForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveBook();
    });
}

// CONFIGURAR BUSCA
function setupSearch() {
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchBooks();
        }
    });
}

// CARREGAR LIVROS
async function loadBooks(filter = 'all') {
    try {
        showLoading();
        const response = await fetch(API_BASE_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        allBooks = await response.json();
        
        if (filter === 'recent') {
            allBooks = allBooks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
        }
        
        displayBooks(allBooks);
        updateStats(allBooks);
        hideLoading();
        
    } catch (error) {
        console.error('Erro ao carregar livros:', error);
        showToast('Erro ao carregar livros. Verifique se a API está rodando.', 'error');
        hideLoading();
        showEmptyState('Erro ao carregar livros');
    }
}

// EXIBIR LISTA DE LIVROS
function displayBooks(books) {
    const container = document.getElementById('booksContainer');
    
    if (!books || books.length === 0) {
        showEmptyState();
        return;
    }
    
    let html = '<div class="row">';
    
    books.forEach(book => {
        html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card book-card h-100">
                    <div class="card-body">
                        <h5 class="card-title text-primary">${escapeHtml(book.title)}</h5>
                        <p class="card-text">
                            <strong>Autor:</strong> ${escapeHtml(book.author)}<br>
                            ${book.genre ? `<strong>Gênero:</strong> ${escapeHtml(book.genre)}<br>` : ''}
                            <strong>Páginas:</strong> ${book.pages}<br>
                            <strong>Preço:</strong> R$ ${book.price.toFixed(2)}
                        </p>
                        ${book.description ? `<p class="card-text text-muted small">${escapeHtml(book.description).substring(0, 100)}${book.description.length > 100 ? '...' : ''}</p>` : ''}
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary btn-sm" onclick="editBook(${book.id})">
                                <i class="fas fa-edit"></i> Editar
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="deleteBook(${book.id}, '${escapeHtml(book.title)}')">
                                <i class="fas fa-trash"></i> Excluir
                            </button>
                            <button class="btn btn-outline-info btn-sm" onclick="viewBook(${book.id})">
                                <i class="fas fa-eye"></i> Ver
                            </button>
                        </div>
                    </div>
                    <div class="card-footer text-muted small">
                        ${book.isbn ? `ISBN: ${book.isbn}<br>` : ''}
                        Criado: ${formatDate(book.createdAt)}
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Exibir estado vazio
function showEmptyState(message = 'Nenhum livro encontrado') {
    const container = document.getElementById('booksContainer');
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-book-open"></i>
            <h4>${message}</h4>
            <p>Que tal adicionar o primeiro livro?</p>
        </div>
    `;
}

// SALVAR LIVRO
async function saveBook() {
    const formData = getFormData();
    const submitBtn = document.querySelector('#bookForm button[type="submit"]');
    const loading = submitBtn.querySelector('.loading');
    
    try {
        submitBtn.disabled = true;
        loading.classList.add('show');
        
        const url = isEditing ? `${API_BASE_URL}/${formData.id}` : API_BASE_URL;
        const method = isEditing ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Erro ${response.status}: ${errorText}`);
        }
        
        const savedBook = await response.json();
        showToast(`Livro "${savedBook.title}" ${isEditing ? 'atualizado' : 'criado'} com sucesso!`, 'success');
        
        resetForm();
        loadBooks();
        
    } catch (error) {
        console.error('Erro ao salvar livro:', error);
        showToast('Erro ao salvar livro: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        loading.classList.remove('show');
    }
}

// EDITAR LIVRO
async function editBook(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Livro não encontrado');
        
        const book = await response.json();
        fillForm(book);
        isEditing = true;
        
        document.getElementById('formTitle').textContent = 'Editar Livro';
        document.getElementById('submitText').textContent = 'Atualizar Livro';
        
        // Scroll para o formulário
        document.querySelector('.book-form').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('Erro ao carregar livro:', error);
        showToast('Erro ao carregar dados do livro', 'error');
    }
}

// DELETAR LIVRO
async function deleteBook(id, title) {
    if (!confirm(`Tem certeza que deseja excluir o livro "${title}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Erro ao excluir livro');
        }
        
        showToast(`Livro "${title}" excluído com sucesso!`, 'success');
        loadBooks();
        
    } catch (error) {
        console.error('Erro ao excluir livro:', error);
        showToast('Erro ao excluir livro', 'error');
    }
}

// Visualizar detalhes do livro
async function viewBook(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Livro não encontrado');
        
        const book = await response.json();
        showBookDetails(book);
        
    } catch (error) {
        console.error('Erro ao carregar livro:', error);
        showToast('Erro ao carregar dados do livro', 'error');
    }
}

// Buscar livros
async function searchBooks() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    
    if (!searchTerm) {
        loadBooks();
        return;
    }
    
    try {
        showLoading();
        
        // Buscar por autor
        let response = await fetch(`${API_BASE_URL}/author/${encodeURIComponent(searchTerm)}`);
        let books = [];
        
        if (response.ok) {
            books = await response.json();
        }
        
        // Se não encontrou por autor, buscar por gênero
        if (books.length === 0) {
            response = await fetch(`${API_BASE_URL}/genre/${encodeURIComponent(searchTerm)}`);
            if (response.ok) {
                books = await response.json();
            }
        }
        
        // Se ainda não encontrou, filtrar localmente por título
        if (books.length === 0 && allBooks.length > 0) {
            books = allBooks.filter(book => 
                book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (book.genre && book.genre.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }
        
        displayBooks(books);
        updateStats(books);
        hideLoading();
        
        if (books.length === 0) {
            showEmptyState(`Nenhum livro encontrado para "${searchTerm}"`);
        }
        
    } catch (error) {
        console.error('Erro ao buscar livros:', error);
        showToast('Erro ao buscar livros', 'error');
        hideLoading();
    }
}

// Cancelar edição
function cancelEdit() {
    resetForm();
}

// Resetar formulário
function resetForm() {
    document.getElementById('bookForm').reset();
    document.getElementById('bookId').value = '';
    isEditing = false;
    
    document.getElementById('formTitle').textContent = 'Adicionar Novo Livro';
    document.getElementById('submitText').textContent = 'Salvar Livro';
}

// Preencher formulário com dados do livro
function fillForm(book) {
    document.getElementById('bookId').value = book.id;
    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('isbn').value = book.isbn || '';
    document.getElementById('pages').value = book.pages;
    document.getElementById('price').value = book.price;
    document.getElementById('genre').value = book.genre || '';
    document.getElementById('description').value = book.description || '';
    
    if (book.publicationDate) {
        const date = new Date(book.publicationDate);
        document.getElementById('publicationDate').value = date.toISOString().split('T')[0];
    }
}

// Obter dados do formulário
function getFormData() {
    const data = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value || null,
        pages: parseInt(document.getElementById('pages').value),
        price: parseFloat(document.getElementById('price').value),
        genre: document.getElementById('genre').value || null,
        description: document.getElementById('description').value || null
    };
    
    const publicationDate = document.getElementById('publicationDate').value;
    if (publicationDate) {
        data.publicationDate = new Date(publicationDate).toISOString();
    } else {
        data.publicationDate = new Date().toISOString();
    }
    
    if (isEditing) {
        data.id = parseInt(document.getElementById('bookId').value);
    }
    
    return data;
}

// Atualizar estatísticas
function updateStats(books) {
    const totalBooks = books.length;
    const uniqueAuthors = [...new Set(books.map(book => book.author))].length;
    const avgPrice = totalBooks > 0 ? books.reduce((sum, book) => sum + book.price, 0) / totalBooks : 0;
    
    document.getElementById('totalBooks').textContent = totalBooks;
    document.getElementById('totalAuthors').textContent = uniqueAuthors;
    document.getElementById('avgPrice').textContent = `R$ ${avgPrice.toFixed(2)}`;
}

// Mostrar detalhes do livro em modal
function showBookDetails(book) {
    const modalHtml = `
        <div class="modal fade" id="bookModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${escapeHtml(book.title)}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <p><strong>Autor:</strong> ${escapeHtml(book.author)}</p>
                                <p><strong>Páginas:</strong> ${book.pages}</p>
                                <p><strong>Preço:</strong> R$ ${book.price.toFixed(2)}</p>
                                ${book.genre ? `<p><strong>Gênero:</strong> ${escapeHtml(book.genre)}</p>` : ''}
                            </div>
                            <div class="col-md-6">
                                ${book.isbn ? `<p><strong>ISBN:</strong> ${book.isbn}</p>` : ''}
                                <p><strong>Publicação:</strong> ${formatDate(book.publicationDate)}</p>
                                <p><strong>Criado:</strong> ${formatDate(book.createdAt)}</p>
                                <p><strong>Atualizado:</strong> ${formatDate(book.updatedAt)}</p>
                            </div>
                        </div>
                        ${book.description ? `<div class="mt-3"><strong>Descrição:</strong><br>${escapeHtml(book.description)}</div>` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-primary" onclick="editBook(${book.id})" data-bs-dismiss="modal">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fechar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove modal anterior se existir
    const existingModal = document.getElementById('bookModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('bookModal'));
    modal.show();
}

// Exportar livros para JSON
function exportBooks() {
    if (allBooks.length === 0) {
        showToast('Não há livros para exportar', 'warning');
        return;
    }
    
    const dataStr = JSON.stringify(allBooks, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `livros_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showToast('Arquivo exportado com sucesso!', 'success');
}

// Utilitários
function showLoading() {
    document.getElementById('booksContainer').innerHTML = `
        <div class="loading text-center py-5">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Carregando...</span>
            </div>
            <p class="mt-2">Carregando livros...</p>
        </div>
    `;
}

function hideLoading() {
    // A função displayBooks já substitui o conteúdo
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.className = `toast ${type === 'error' ? 'bg-danger text-white' : type === 'success' ? 'bg-success text-white' : 'bg-info text-white'}`;
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}