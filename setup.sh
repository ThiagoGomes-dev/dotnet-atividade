#!/bin/bash

echo "🚀 CONFIGURANDO PROJETO BOOK MANAGEMENT API"
echo "==========================================="

# Verificar se tem .NET 9.0
echo "📋 Verificando pré-requisitos..."
if ! command -v dotnet &> /dev/null; then
    echo "❌ .NET SDK não encontrado. Instale em: https://dotnet.microsoft.com/download"
    exit 1
fi

# Verificar se tem Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não encontrado. Instale em: https://www.docker.com/products/docker-desktop/"
    exit 1
fi

echo "✅ Pré-requisitos OK"

# Restaurar dependências
echo "📦 Restaurando dependências..."
dotnet restore

# Verificar se Docker está rodando
echo "🐳 Verificando Docker..."
if ! docker info &> /dev/null; then
    echo "❌ Docker não está rodando. Inicie o Docker Desktop."
    exit 1
fi

# Subir banco de dados
echo "🗄️ Iniciando banco de dados PostgreSQL..."
docker-compose up -d

echo "⏳ Aguardando banco inicializar (15 segundos)..."
sleep 15

# Aplicar migrações
echo "🔧 Aplicando migrações do banco..."
dotnet ef database update

echo ""
echo "✅ SETUP COMPLETO!"
echo "==================="
echo ""
echo "📍 Próximos passos:"
echo "   1. Execute: dotnet run"
echo "   2. Acesse: http://localhost:5096"
echo ""
echo "🔗 URLs importantes:"
echo "   • Interface Web: http://localhost:5096"
echo "   • OpenAPI Schema: http://localhost:5096/openapi/v1.json"
echo ""
echo "🐛 Em caso de problemas:"
echo "   • Verifique se as portas 5432 e 8080 estão livres"
echo "   • Execute: docker-compose logs para ver logs do banco"
echo ""