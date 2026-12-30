# Tasks

## 1. Preferência e primeira exibição

- [x] 1.1 Registrar capturas de referência do tema claro no início, no índice e no artigo em 375 e 1440 px. Guardar as medidas do cabeçalho e do primeiro cartão para comparação.
- [x] 1.2 Definir os dois temas em `app/globals.css` e preparar a leitura da escolha em `PublicDocument`. Testar a página sem preferência sob sistema escuro e com preferência escura sob sistema claro, atrasando os scripts do React para inspecionar a primeira pintura.
- [x] 1.3 Cobrir valor inválido e falhas de leitura e escrita. Verificar o tema claro na ausência de valor válido, o funcionamento da troca na página atual e a inicialização de `/pt/blog/?q=sysreptor` mesmo com armazenamento bloqueado.

## 2. Switch e cabeçalho

- [x] 2.1 Criar `ThemeSwitch` e integrar uma instância ao `SiteHeader`. Verificar a posição do sol e da lua, o nome localizado, o estado anunciado, o foco e uma única troca por toque, clique, Enter ou Espaço. Sem JavaScript, confirmar a ausência de controle inerte.
- [x] 2.2 Atualizar os testes de cabeçalho e acessibilidade para validar a ordem do Tab em EN e PT, a área de toque de 56 × 44 px e a navegação até o e-mail por Contact. Conferir 320, 375, 390, 640, 641 e 1440 px, zoom de 200% e a verificação existente de 160 px.
- [x] 2.3 Testar troca nos dois sentidos, recarregamento, retorno pelo histórico e passagem entre idiomas. Confirmar que a mudança de tema não reinicia a busca, não altera a âncora nem desloca o conteúdo, inclusive com movimento reduzido.
- [x] 2.4 Registrar o novo componente cliente na auditoria e documentar o padrão claro e a preferência local. Executar `pnpm build` e `pnpm audit:bundle` mantendo os limites atuais.

## 3. Cores e conteúdo público

- [x] 3.1 Aplicar as cores ao portfólio, grade, marca, contato, rodapé e 404. Comparar com as capturas claras e conferir no tema escuro a separação do terminal, os fundos dos logotipos e os estados de foco e passagem do mouse.
- [x] 3.2 Revisar busca, paginação, seletor de idioma, cartões e estados de erro nas duas paletas. Testar acervo paginado e resultados vazios com dados temporários. Conferir que “Ler artigo” continua visível a 375 × 667 px.
- [x] 3.3 Adaptar estilos de artigo, código, tabelas, mídias e assinatura. Testar o artigo CWES em EN e PT e exemplos temporários de código e GIF. Validar LinkedIn preto à esquerda, e-mail branco à direita e as mesmas URLs. Conferir a prévia clara do CMS.
- [x] 3.4 Medir contraste com axe e inspeção sobre a grade e o brilho. Exigir 4,5∶1 em texto comum e 3∶1 em texto grande, foco e limites funcionais. Validar ícones e estados distinguíveis sem cor.

## 4. Aceite integrado

- [x] 4.1 Executar `pnpm test:all`, os testes bilíngues, GIF e CMS V2 e o Lighthouse no ambiente do projeto. Confirmar exportação estática, ausência de alertas de hidratação e notas mínimas de 90 nas quatro categorias do projeto.
- [x] 4.2 Apresentar capturas claro/escuro do início, blog e artigo no celular e no computador. Confirmar com `git diff HEAD -- content/` que nenhum arquivo editorial foi modificado. Separar a revisão visual da publicação.
