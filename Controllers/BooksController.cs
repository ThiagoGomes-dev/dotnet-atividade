using BookManagementApi.Data;
using BookManagementApi.DTOs;
using BookManagementApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookManagementApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BooksController : ControllerBase
    {
        private readonly BookContext _context;
        private readonly ILogger<BooksController> _logger;

        public BooksController(BookContext context, ILogger<BooksController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // LISTAR TODOS OS LIVROS
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BookDto>>> GetBooks()
        {
            try
            {
                var books = await _context.Books
                    .Select(b => new BookDto
                    {
                        Id = b.Id,
                        Title = b.Title,
                        Author = b.Author,
                        ISBN = b.ISBN,
                        PublicationDate = b.PublicationDate,
                        Pages = b.Pages,
                        Genre = b.Genre,
                        Description = b.Description,
                        Price = b.Price,
                        CreatedAt = b.CreatedAt,
                        UpdatedAt = b.UpdatedAt
                    })
                    .ToListAsync();

                return Ok(books);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao buscar livros");
                return StatusCode(500, "Erro interno do servidor");
            }
        }

        // BUSCAR LIVRO POR ID
        [HttpGet("{id}")]
        public async Task<ActionResult<BookDto>> GetBook(int id)
        {
            try
            {
                var book = await _context.Books.FindAsync(id);

                if (book == null)
                {
                    return NotFound($"Livro com ID {id} não foi encontrado");
                }

                var bookDto = new BookDto
                {
                    Id = book.Id,
                    Title = book.Title,
                    Author = book.Author,
                    ISBN = book.ISBN,
                    PublicationDate = book.PublicationDate,
                    Pages = book.Pages,
                    Genre = book.Genre,
                    Description = book.Description,
                    Price = book.Price,
                    CreatedAt = book.CreatedAt,
                    UpdatedAt = book.UpdatedAt
                };

                return Ok(bookDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao buscar livro com ID {BookId}", id);
                return StatusCode(500, "Erro interno do servidor");
            }
        }

        // CADASTRAR NOVO LIVRO
        [HttpPost]
        public async Task<ActionResult<BookDto>> CreateBook(CreateBookDto createBookDto)
        {
            try
            {
                // VERIFICAR SE ISBN JA EXISTE
                if (!string.IsNullOrEmpty(createBookDto.ISBN))
                {
                    var existingBook = await _context.Books
                        .FirstOrDefaultAsync(b => b.ISBN == createBookDto.ISBN);
                    
                    if (existingBook != null)
                    {
                        return Conflict($"Já existe um livro com o ISBN {createBookDto.ISBN}");
                    }
                }

                var book = new Book
                {
                    Title = createBookDto.Title,
                    Author = createBookDto.Author,
                    ISBN = createBookDto.ISBN,
                    PublicationDate = createBookDto.PublicationDate,
                    Pages = createBookDto.Pages,
                    Genre = createBookDto.Genre,
                    Description = createBookDto.Description,
                    Price = createBookDto.Price,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Books.Add(book);
                await _context.SaveChangesAsync();

                var bookDto = new BookDto
                {
                    Id = book.Id,
                    Title = book.Title,
                    Author = book.Author,
                    ISBN = book.ISBN,
                    PublicationDate = book.PublicationDate,
                    Pages = book.Pages,
                    Genre = book.Genre,
                    Description = book.Description,
                    Price = book.Price,
                    CreatedAt = book.CreatedAt,
                    UpdatedAt = book.UpdatedAt
                };

                return CreatedAtAction(nameof(GetBook), new { id = book.Id }, bookDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao criar livro");
                return StatusCode(500, "Erro interno do servidor");
            }
        }

        // ATUALIZAR LIVRO EXISTENTE
        [HttpPut("{id}")]
        public async Task<ActionResult<BookDto>> UpdateBook(int id, UpdateBookDto updateBookDto)
        {
            try
            {
                var book = await _context.Books.FindAsync(id);
                if (book == null)
                {
                    return NotFound($"Livro com ID {id} não foi encontrado");
                }

                // VERIFICAR ISBN DUPLICADO
                if (!string.IsNullOrEmpty(updateBookDto.ISBN) && updateBookDto.ISBN != book.ISBN)
                {
                    var existingBook = await _context.Books
                        .FirstOrDefaultAsync(b => b.ISBN == updateBookDto.ISBN && b.Id != id);
                    
                    if (existingBook != null)
                    {
                        return Conflict($"Já existe outro livro com o ISBN {updateBookDto.ISBN}");
                    }
                }

                // ATUALIZAR DADOS
                book.Title = updateBookDto.Title;
                book.Author = updateBookDto.Author;
                book.ISBN = updateBookDto.ISBN;
                book.PublicationDate = updateBookDto.PublicationDate;
                book.Pages = updateBookDto.Pages;
                book.Genre = updateBookDto.Genre;
                book.Description = updateBookDto.Description;
                book.Price = updateBookDto.Price;
                book.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var bookDto = new BookDto
                {
                    Id = book.Id,
                    Title = book.Title,
                    Author = book.Author,
                    ISBN = book.ISBN,
                    PublicationDate = book.PublicationDate,
                    Pages = book.Pages,
                    Genre = book.Genre,
                    Description = book.Description,
                    Price = book.Price,
                    CreatedAt = book.CreatedAt,
                    UpdatedAt = book.UpdatedAt
                };

                return Ok(bookDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao atualizar livro com ID {BookId}", id);
                return StatusCode(500, "Erro interno do servidor");
            }
        }

        // DELETAR LIVRO
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBook(int id)
        {
            try
            {
                var book = await _context.Books.FindAsync(id);
                if (book == null)
                {
                    return NotFound($"Livro com ID {id} não foi encontrado");
                }

                _context.Books.Remove(book);
                await _context.SaveChangesAsync();

                return Ok($"Livro '{book.Title}' foi excluído com sucesso");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao excluir livro com ID {BookId}", id);
                return StatusCode(500, "Erro interno do servidor");
            }
        }

        // BUSCAR LIVROS POR AUTOR
        [HttpGet("author/{author}")]
        public async Task<ActionResult<IEnumerable<BookDto>>> GetBooksByAuthor(string author)
        {
            try
            {
                var books = await _context.Books
                    .Where(b => b.Author.ToLower().Contains(author.ToLower()))
                    .Select(b => new BookDto
                    {
                        Id = b.Id,
                        Title = b.Title,
                        Author = b.Author,
                        ISBN = b.ISBN,
                        PublicationDate = b.PublicationDate,
                        Pages = b.Pages,
                        Genre = b.Genre,
                        Description = b.Description,
                        Price = b.Price,
                        CreatedAt = b.CreatedAt,
                        UpdatedAt = b.UpdatedAt
                    })
                    .ToListAsync();

                return Ok(books);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao buscar livros do autor {Author}", author);
                return StatusCode(500, "Erro interno do servidor");
            }
        }

        // BUSCAR LIVROS POR GENERO
        [HttpGet("genre/{genre}")]
        public async Task<ActionResult<IEnumerable<BookDto>>> GetBooksByGenre(string genre)
        {
            try
            {
                var books = await _context.Books
                    .Where(b => b.Genre != null && b.Genre.ToLower().Contains(genre.ToLower()))
                    .Select(b => new BookDto
                    {
                        Id = b.Id,
                        Title = b.Title,
                        Author = b.Author,
                        ISBN = b.ISBN,
                        PublicationDate = b.PublicationDate,
                        Pages = b.Pages,
                        Genre = b.Genre,
                        Description = b.Description,
                        Price = b.Price,
                        CreatedAt = b.CreatedAt,
                        UpdatedAt = b.UpdatedAt
                    })
                    .ToListAsync();

                return Ok(books);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro ao buscar livros do gênero {Genre}", genre);
                return StatusCode(500, "Erro interno do servidor");
            }
        }
    }
}