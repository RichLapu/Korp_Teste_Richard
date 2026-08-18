# Korp Viasoft - Sistema de Emissão de Notas Fiscais

Este repositório contém a solução técnica para o desafio de desenvolvimento full-stack da Korp Viasoft. O projeto foi construído utilizando uma arquitetura de microsserviços com separação clara de responsabilidades.

##  Arquitetura do Sistema
O sistema foi dividido em três partes principais:
1. **Frontend:** Desenvolvido em Angular (TypeScript, HTML, CSS).
2. **StockApi (Serviço de Estoque):** Microsserviço desenvolvido em C# (.NET Core), responsável por gerenciar o cadastro de produtos e o controle de saldos.
3. **InvoiceApi (Serviço de Faturamento):** Microsserviço desenvolvido em C# (.NET Core), responsável por gerenciar a emissão das notas fiscais e orquestrar a baixa de estoque comunicando-se com a `StockApi`.

O banco de dados utilizado foi o **MySQL**, hospedado na nuvem através do AWS RDS, garantindo a persistência física e remota dos dados.

---

##  Detalhamento Técnico

### 1. Ciclos de Vida do Angular Utilizados
Foi utilizado principalmente o ciclo **`ngOnInit`**. Ele foi essencial para disparar as requisições HTTP assim que as telas de Faturamento e Estoque são inicializadas, buscando as listas de produtos e as notas fiscais pré-existentes na base de dados antes mesmo de o usuário interagir com a interface.

### 2. Uso da Biblioteca RxJS
A biblioteca RxJS foi amplamente utilizada para lidar com a natureza assíncrona da comunicação com as APIs:
* Utilizamos **`Observable`** no `ApiService` para tipar e mapear os retornos das chamadas HTTP.
* Empregamos o método **`.subscribe()`** nos componentes visuais (`notas-fiscais.component.ts` e `produtos.component.ts`) para consumir os dados, tratar as respostas e atualizar a interface de forma reativa.
* Implementamos lógica de observação para capturar as mensagens de erro assíncronas vindas do backend.

### 3. Bibliotecas e Componentes Visuais
* O projeto utilizou os módulos nativos do Angular (`CommonModule`, `FormsModule` para uso do `ngModel` e `HttpClientModule`).
* Para a interface visual, optou-se por construir tudo com **HTML5 e CSS3 nativos** utilizando *Flexbox*. Essa escolha garantiu leveza, responsividade e um design limpo, priorizando a performance sem inflar a aplicação com bibliotecas visuais de terceiros pesadas.

### 4. Frameworks Utilizados no C#
As APIs backend foram construídas utilizando:
* **ASP.NET Core Web API:** Para a criação da estrutura e roteamento dos endpoints RESTful.
* **Entity Framework Core (Pomelo.EntityFrameworkCore.MySql):** Atuando como ORM para o mapeamento objeto-relacional (Code-First) e comunicação direta com o banco de dados MySQL na AWS.

### 5. Tratamento de Erros e Exceções no Backend
A resiliência do sistema foi tratada com rigor, focando especialmente no requisito de *Tratamento de Falhas* entre microsserviços:
* Utilizamos blocos `try/catch` na `InvoiceApi` ao realizar requisições HTTP para a `StockApi` (durante a solicitação de baixa de estoque na impressão da nota).
* Caso o serviço de estoque fique indisponível, a exceção é capturada internamente, o processo de impressão é interrompido, e a API retorna um **StatusCode 503 (Service Unavailable)** junto a uma mensagem amigável em formato JSON. O Angular lê este erro e exibe o feedback visual apropriado ao usuário na tela, impedindo inconsistências.

### 6. Utilização de LINQ no C#
O LINQ foi fundamental e utilizado constantemente nas consultas e manipulações de dados, tais como:
* Consultas condicionais de busca (`.Where(p => p.Id == id)`).
* Ordenação de coleções diretamente na consulta do banco (`.OrderByDescending(n => n.Id)`), garantindo que as notas mais recentes sejam listadas primeiro.
* Operações de agregação e Eager Loading (`.Include()`) para carregar a lista de Itens vinculados à respectiva Nota Fiscal de forma eficiente.


Link do video de Apresentação: https://drive.google.com/file/d/1kiL7AK6cCAQcip5Hlr_12FbawSWZQnRf/view?usp=sharing

Obrigado!