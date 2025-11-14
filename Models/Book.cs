using System.ComponentModel.DataAnnotations;

namespace BookManagementApi.Models
{
    public class Book
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "O título é obrigatório")]
        [StringLength(200, ErrorMessage = "O título deve ter no máximo 200 caracteres")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "O autor é obrigatório")]
        [StringLength(150, ErrorMessage = "O nome do autor deve ter no máximo 150 caracteres")]
        public string Author { get; set; } = string.Empty;

        [StringLength(13, ErrorMessage = "O ISBN deve ter no máximo 13 caracteres")]
        public string? ISBN { get; set; }

        public DateTime PublicationDate { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "O número de páginas deve ser maior que 0")]
        public int Pages { get; set; }

        [StringLength(100, ErrorMessage = "O gênero deve ter no máximo 100 caracteres")]
        public string? Genre { get; set; }

        [StringLength(1000, ErrorMessage = "A descrição deve ter no máximo 1000 caracteres")]
        public string? Description { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "O preço deve ser maior ou igual a 0")]
        public decimal Price { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}