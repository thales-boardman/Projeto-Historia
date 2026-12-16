# História Hoje

Uma aplicação para descobrir acontecimentos históricos e entender como eles continuam presentes no nosso cotidiano.

## O que já funciona

- Leitura de vinte e um acontecimentos com textos de aproximadamente dois minutos, incluindo data, categoria, contexto e importância histórica.
- Navegação circular e escolha de um acontecimento aleatório.
- Biblioteca com todos os acontecimentos.
- Favoritos salvos no `localStorage` do navegador.
- Controle de texto com quatro tamanhos, também salvo no navegador.
- Dez citações históricas que alternam automaticamente e mostram autoria, data e fonte.
- Layout responsivo para celular e computador.

## Executar localmente

É necessário ter Node.js instalado.

```bash
npm install
npm run dev
```

Para validar a versão de produção:

```bash
npm run lint
npm run build
npm run preview
```

## Tecnologias

- React e Vite
- JavaScript, HTML e CSS
- JSON local como fonte inicial dos acontecimentos

Os acontecimentos ficam em `src/data/historias.json`; as citações e suas fontes estão em `src/data/citacoes.json`. Os favoritos e a preferência de tamanho do texto ficam salvos no navegador e não exigem conta. Os créditos e as licenças das imagens de terceiros aparecem junto às respectivas imagens.

## Publicação

O workflow do GitHub Actions publica o conteúdo de `dist` no GitHub Pages quando há alterações na branch `main`. O endereço do site fica na seção **Settings → Pages** do repositório.

## Próximas etapas

React Router, API REST com Node.js e Express, banco MySQL e autenticação podem ser adicionados gradualmente, mantendo a aplicação simples enquanto esses recursos ainda não existem.
