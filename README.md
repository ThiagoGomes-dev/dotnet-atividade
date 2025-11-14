# Book Management API

Sistema de gerenciamento de livros com API REST e interface web.

## Setup Rápido

```bash
git clone <seu-repositorio> && cd BookManagementApi
chmod +x setup.sh && ./setup.sh
dotnet run
```

Acesse: http://localhost:5096

## Setup Manual

1. **Clonar projeto**
```bash
git clone <URL_DO_SEU_REPOSITORIO>
cd BookManagementApi
```

2. **Instalar dependências**
```bash
dotnet restore
```

3. **Configurar banco de dados**
```bash
docker-compose up -d
dotnet ef database update
```

4. **Executar**
```bash
dotnet run
```

## URLs
- Interface Web: http://localhost:5096
- API: http://localhost:5096/api/books
- OpenAPI: http://localhost:5096/openapi/v1.json

## Para GitHub
```bash
git add .
git commit -m "feat: sistema de gerenciamento de livros"
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

## Pré-requisitos
- .NET 9.0 SDK
- Docker Desktop
- Git

## Funcionalidades

### API (Backend)
- CRUD completo de livros
- PostgreSQL com Entity Framework
- Validações e regras de negócio
- Busca por autor e gênero

### Frontend (Interface Web)
- Interface moderna com Bootstrap
- Formulário dinâmico para criar/editar
- Busca em tempo real
- Estatísticas e exportação

## Endpoints da API

| Método | URL | Função |
|--------|-----|--------|
| GET | `/api/books` | Listar todos os livros |
| GET | `/api/books/{id}` | Buscar livro por ID |
| POST | `/api/books` | Criar novo livro |
| PUT | `/api/books/{id}` | Atualizar livro |
| DELETE | `/api/books/{id}` | Deletar livro |
| GET | `/api/books/author/{autor}` | Buscar por autor |
| GET | `/api/books/genre/{genero}` | Buscar por gênero |

## Exemplo de uso

### Criar livro
```bash
curl -X POST http://localhost:5096/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Dom Casmurro",
    "author": "Machado de Assis",
    "pages": 256,
    "price": 25.90,
    "genre": "Literatura"
  }'
```

### Listar livros
```bash
curl http://localhost:5096/api/books
```

## Estrutura do projeto

```
BookManagementApi/
├── Controllers/        # Endpoints da API
├── Models/            # Modelo do livro
├── DTOs/              # Objetos de transferência
├── Data/              # Contexto do banco
└── wwwroot/           # Interface web
```

## Campos do livro

- **ID**: Auto incremento
- **Título**: Obrigatório (máx 200 chars)
- **Autor**: Obrigatório (máx 150 chars)
- **ISBN**: Único (máx 13 chars)
- **Páginas**: Número maior que 0
- **Preço**: Valor decimal
- **Gênero**: Opcional (máx 100 chars)
- **Descrição**: Opcional (máx 1000 chars)
- **Data de Publicação**: Data
- **Criado em**: Automático
- **Atualizado em**: Automático

## Tecnologias

### Backend
- ASP.NET Core 9.0
- Entity Framework Core
- PostgreSQL
- OpenAPI

### Frontend
- HTML5, CSS3, JavaScript
- Bootstrap 5
- Font Awesome
- Fetch API

## Comandos úteis

### Entity Framework
```bash
dotnet ef migrations add NomeDaMigracao
dotnet ef database update
dotnet ef migrations remove
```

### Docker
```bash
docker-compose up -d          # Subir containers
docker-compose down           # Parar containers
docker logs bookmanagement_postgres  # Ver logs
```

### Desenvolvimento
```bash
docker-compose up -d    # Subir banco
dotnet run              # Executar aplicação
```

---

Sistema desenvolvido com ASP.NET Core e PostgreSQL.