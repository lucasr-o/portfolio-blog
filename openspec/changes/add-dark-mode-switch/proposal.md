# Proposal

## Why

O site oferece apenas o tema claro. Um controle manual permite ler o portfólio e os textos longos em fundo escuro, mantendo a aparência atual para quem chega pela primeira vez.

## What Changes

- Incluir um único switch de tema no cabeçalho público, entre os links e o contato no computador e à direita da segunda linha no celular.
- Abrir em modo claro mesmo quando o sistema operacional estiver em modo escuro. Lembrar a escolha explícita neste navegador entre páginas, idiomas e visitas.
- Preservar a posição de leitura e a busca durante a troca. Aplicar a escolha salva antes de mostrar a página.
- Usar grafite, texto claro, azul e grade discretos no modo escuro, preservando as cores originais das mídias e a ordem dos contatos na assinatura.
- Garantir operação por teclado e toque, foco visível, contraste e leitura em caso de falha de armazenamento ou ausência de JavaScript.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `site-quality` passa a incluir seleção e persistência do tema, legibilidade em ambos os modos e integração do switch à navegação compartilhada.

## Impact

O escopo inclui o portfólio, os índices e artigos em português e inglês, a busca, a paginação e a página 404. Afeta `PublicDocument`, `SiteHeader`, estilos públicos e compartilhados, testes de interface e a auditoria do JavaScript enviado ao navegador.

A entrega continua estática. Os textos, as imagens, as datas e as URLs dos artigos permanecem intactos. O editor, a prévia administrativa, as imagens de compartilhamento e a infraestrutura de publicação mantêm sua aparência e funcionamento atuais.
