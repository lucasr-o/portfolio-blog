# Design

## Context

A página inicial, os dois idiomas do blog e o 404 global usam `PublicDocument` e `SiteHeader`. A exportação estática gera o HTML antes de conhecer o navegador. O documento já prepara a busca no cabeçalho do HTML. A prévia do CMS usa os estilos dos artigos em outro documento, com variáveis próprias.

## Goals / Non-Goals

**Objetivos** — manter a paleta clara atual como padrão, trocar apenas a apresentação e conservar os dois níveis de navegação no celular. Ver os [critérios de aceite](specs/site-quality/spec.md).

**Fora desta proposta** — opção automática pelo sistema, sincronização entre dispositivos, conta, tema administrativo, mudança editorial ou alteração das imagens de compartilhamento.

## Decisions

### 1. Um interruptor que mostra o tema atual

O sol ocupa a posição esquerda no claro. A lua ocupa a direita no escuro. O trilho mede 56 × 30 px dentro de uma área interativa de 56 × 44 px. Usar os ícones já disponíveis em `lucide-react`. A posição ajuda a diferenciar o tema do seletor EN/PT. Um ícone isolado deixaria ambíguo se representa a ação ou o estado.

```text
Computador
lucas-reis                 Work / Blog / About    [☀   ]   Contact

Celular · blog em português
lucas-reis                                 Contato
Experiência    Blog    Sobre               [   ☾]
```

Inserir uma única instância em `SiteHeader`, após o grupo de links e antes do contato de desktop. Até 40rem, o contato móvel já vem antes da navegação. Manter a ordem do HTML e empurrar o switch à direita da segunda linha. O botão de contato continua em destaque.

Na medição do cabeçalho atual em português a 320 px, a linha tem 288 px úteis e 78 px livres após “Sobre”. O switch deixa 22 px de separação. Acima do ponto de quebra, agrupar switch e contato com intervalo menor para evitar dois espaçamentos largos. Com zoom extremo, permitir quebra em ordem de leitura. Reservar o espaço durante o carregamento para evitar saltos.

Usar um botão nativo com `role="switch"`, nome fixo “Modo escuro” ou “Dark mode” e `aria-checked` verdadeiro apenas no escuro. Os ícones ficam fora da leitura assistiva. O clique nativo atende toque, Enter e Espaço, sem segundo acionamento por teclado. Indicar foco com contorno e respeitar movimento reduzido.

### 2. A escolha vale para todas as páginas públicas

Usar uma chave local `lucas-reis.theme` com valores `light` e `dark`. A preferência do sistema não altera essa decisão. Ausência, erro de leitura ou valor desconhecido resultam no tema claro. Uma falha ao salvar mantém a escolha atual enquanto o documento estiver aberto. Não prometer persistência quando o navegador bloquear o armazenamento.

Em `PublicDocument`, uma leitura curta e síncrona no início do HTML aplica `data-theme` ao elemento raiz antes de exibir conteúdo. Isolar possíveis erros do código que prepara a busca. Definir `color-scheme` explicitamente conforme o tema para controles nativos. Esperar a montagem do React para colorir a página causaria uma transição clara indesejada em acessos diretos.

Manter o cabeçalho estático e limitar a lógica interativa a `ThemeSwitch`. A aparência inicial do controle deriva do tema da raiz. Habilitar o controle somente quando o estado acessível estiver sincronizado. Ao alternar, atualizar a raiz e o estado local, depois tentar persistir. Na restauração do histórico, reconciliar a preferência salva quando disponível. Evitar recarregar a rota, remontar o artigo ou reiniciar a busca. Sem JavaScript, exibir o tema claro e ocultar o switch inativo.

### 3. Cores de leitura com a mesma identidade

Preservar os valores atuais em `app/globals.css` e definir substituições para o modo escuro. Evitar filtros globais que alterariam os prints da CWES. A paleta é uma proposta inicial para validar visualmente.

| Uso | Valor proposto | Contraste sobre grafite |
| --- | --- | --- |
| Fundo grafite | `#151616` | — |
| Superfície de campos e blocos de código | `#202223` | — |
| Texto principal | `#F2F1ED` | 16,0∶1 |
| Texto secundário | `#B9BBB8` | 9,4∶1 |
| Links e foco | `#89BEFF` | 9,4∶1 |
| Contorno interativo | `#81868F` | 5,0∶1 |

Os cálculos usam cores sólidas. Reavaliar nos pontos em que a grade e o brilho azul passam atrás dos controles. Usar linhas sutis para divisores decorativos, texto escuro sobre preenchimentos azuis claros e um contorno discreto para distinguir o terminal do fundo.

Revisar os valores fixos em `home.module.css`, grade, busca, paginação, idioma, botão de contato, 404, assinatura e `packages/blog-ui/article.module.css`. Incluir tabelas, citações, blocos de código, realce de sintaxe, controles de GIF e estados de erro. Manter fundos claros nas molduras institucionais e dar uma base clara à marca escura do cabeçalho. Preservar foto e mídia sem filtros.

A assinatura conserva LinkedIn preto à esquerda com texto branco e contorno claro no escuro. “Enviar e-mail” permanece branco à direita com texto escuro. Aplicar essa escolha também em inglês e manter contraste ao passar o mouse ou usar teclado.

## Risks / Trade-offs

- **Estilo compartilhado com o editor** → dar valores claros de reserva às novas variáveis dos artigos. Conferir a prévia protegida sem levar o switch ao CMS.
- **Regressão no teclado** → atualizar a sequência esperada em `e2e/header.spec.js` e `e2e/accessibility.spec.js`. Preservar o salto ao conteúdo e o foco do e-mail depois de Contact.
- **Custo de JavaScript** → o último teste local registrou 225.290 bytes compactados na maior rota para um limite de 230.000. Reutilizar as dependências atuais, registrar a fronteira cliente em `scripts/audit-bundle.mjs` e manter os limites.
- **Duas versões do requisito de cabeçalho** → a mudança anterior `polish-work-featured-post-mobile-header` ainda contém um ajuste pendente de arquivamento. Esta proposta adiciona requisitos independentes e preserva o contato como última ação no desktop e a primeira linha móvel.

## Migration Plan

Após aprovação e implementação, validar a exportação estática e as duas paletas. Se os arquivos compartilhados do blog forem alterados, verificar também a imagem do CMS. A publicação futura segue o fluxo habitual do projeto. Uma reversão restaura o site anterior, que ignora a chave local. Nenhuma migração editorial é necessária.
