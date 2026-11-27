# EletroTudo Entregas — Versão Java (Spring Boot + PostgreSQL)

Projeto estruturado em **3 camadas** (Controllers/API, Services/Regras de Negócio, Repositories/PostgreSQL) equivalente ao sistema EletroTudo Entregas.

## Pré-requisitos
- **Java 21+**
- **Maven 3.9+**
- **PostgreSQL 15+**

## Configuração do Banco de Dados
Crie um banco PostgreSQL chamado `eletrotudo_entregas` e defina as variáveis de ambiente (ou ajuste `src/main/resources/application.properties`):

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=eletrotudo_entregas
export DB_USER=postgres
export DB_PASSWORD=sua_senha
```

Na inicialização, o Spring executará automaticamente `schema.sql` (criação de tabelas, chaves estrangeiras e índices) e `data.sql` (carga inicial idempotente).

## Executando o Projeto
```bash
mvn spring-boot:run
```

## Servindo o Front-end junto ao Spring Boot
Para empacotar a interface React já compilada dentro do projeto Java:
1. Execute `npm run build` na raiz do projeto web.
2. Copie o conteúdo de `dist/` para `java-eletrotudo-entregas/src/main/resources/static/`.
3. Execute `mvn spring-boot:run` — a aplicação abrirá em `http://localhost:8080`.
