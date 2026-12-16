# História Hoje

Uma aplicação para descobrir acontecimentos históricos e entender como eles continuam presentes no nosso cotidiano.

## O que já funciona

- Leitura de vinte e um acontecimentos com textos de aproximadamente dois minutos, incluindo data, categoria, contexto e importância histórica.
- Navegação circular e escolha de um acontecimento aleatório.
- Biblioteca com todos os acontecimentos.
- Favoritos salvos no `localStorage` do navegador.
- Controle de texto com quatro tamanhos, também salvo no navegador.
- Dez citações históricas que alternam automaticamente e mostram autoria, data e fonte.
- História do dia escolhida de forma previsível pela data local, sem necessidade de conta.
- Fontes e leituras complementares públicas em cada acontecimento.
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

## API Express opcional

A aplicação funciona sem servidor usando os arquivos JSON locais. O GitHub Pages continua nesse modo estático por padrão. Para iniciar a API em outro terminal, na raiz do repositório:

```bash
cd backend
npm install
npm start
```

Para conectar o frontend local à API, crie `.env.local` na raiz com:

```dotenv
VITE_API_URL=/api
```

Reinicie o Vite depois de alterar o arquivo. O proxy de desenvolvimento encaminha `/api` para `http://localhost:3001`. Também é possível informar a URL base de uma API hospedada, por exemplo `VITE_API_URL=https://api.exemplo.com/api`. Se uma API configurada estiver indisponível, a aplicação mostra o erro e permite tentar novamente, sem trocar silenciosamente para os dados locais.

Rotas disponíveis:

- `GET /api/health`
- `GET /api/historias`
- `GET /api/historias/:id`
- `GET /api/citacoes`

O servidor aceita `PORT` (padrão `3001`) e `CORS_ORIGIN` para restringir origens, separadas por vírgula. Sem essa configuração, a API pública somente leitura permite requisições de qualquer origem.

## Tecnologias

- React e Vite
- JavaScript, HTML e CSS
- JSON local como fonte inicial dos acontecimentos
- Node.js e Express para a API REST opcional

Os acontecimentos e suas fontes ficam em `src/data/historias.json`; as citações e suas fontes estão em `src/data/citacoes.json`. Os favoritos e a preferência de tamanho do texto ficam salvos no navegador e não exigem conta. Os créditos e as licenças das imagens de terceiros aparecem junto às respectivas imagens.

## Publicação

O workflow do GitHub Actions publica o conteúdo de `dist` no GitHub Pages quando há alterações na branch `main`. O endereço do site fica na seção **Settings → Pages** do repositório.

O banco MySQL e a autenticação continuam como etapas futuras; a API atual é somente leitura e não exige login.
