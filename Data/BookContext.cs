using BookManagementApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BookManagementApi.Data
{
    public class BookContext : DbContext
    {
        public BookContext(DbContextOptions<BookContext> options) : base(options) { }

        public DbSet<Book> Books { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // CONFIGURAR TABELA DE LIVROS
            modelBuilder.Entity<Book>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();
                
                entity.Property(e => e.Title)
                      .IsRequired()
                      .HasMaxLength(200);

                entity.Property(e => e.Author)
                      .IsRequired()
                      .HasMaxLength(150);

                entity.Property(e => e.ISBN)
                      .HasMaxLength(13);

                entity.Property(e => e.Genre)
                      .HasMaxLength(100);

                entity.Property(e => e.Description)
                      .HasMaxLength(1000);

                entity.Property(e => e.Price)
                      .HasPrecision(10, 2);

                entity.Property(e => e.CreatedAt)
                      .IsRequired();

                entity.Property(e => e.UpdatedAt)
                      .IsRequired();

                // CRIAR INDICES PARA BUSCA
                entity.HasIndex(e => e.Title);
                entity.HasIndex(e => e.Author);
                entity.HasIndex(e => e.ISBN).IsUnique().HasFilter("\"ISBN\" IS NOT NULL");
            });
        }
    }
}