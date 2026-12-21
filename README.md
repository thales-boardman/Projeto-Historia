# História Hoje

Uma aplicação para descobrir acontecimentos históricos e entender como eles continuam presentes no nosso cotidiano.

## O que já funciona

- Leitura de vinte e um acontecimentos com textos de aproximadamente dois minutos, incluindo data, categoria, contexto e importância histórica.
- Navegação circular e escolha de um acontecimento aleatório.
- Biblioteca com todos os acontecimentos.
- Favoritos salvos localmente para visitantes e sincronizados na conta quando você entra.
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
npm run migrate
npm start
```

O `npm run migrate` lê a connection string direta `DATABASE_URL_UNPOOLED` do `.env.local` da raiz e prepara o schema; o backend usa a conexão poolada `DATABASE_URL`. Os scripts do backend carregam esse `.env.local` automaticamente.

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
- `POST /api/auth/register` — cria conta com e-mail e senha.
- `POST /api/auth/login` — inicia sessão e retorna token Bearer.
- `GET /api/auth/me` — valida a sessão e carrega os favoritos da conta.
- `PUT /api/auth/favorites` — atualiza favoritos da conta.
- `DELETE /api/auth/session` — encerra a sessão.

Sem `DATABASE_URL`, o modo local guarda contas e senhas com hash em `backend/database/accounts.json`, ignorado pelo Git. Com Neon, contas, sessões e favoritos ficam no PostgreSQL. Senhas são derivadas com scrypt; o frontend guarda o token de sessão no armazenamento local. O login de demonstração ainda precisa de controles adicionais antes de uso comercial.

O servidor aceita `PORT` (padrão `3001`) e `CORS_ORIGIN` para restringir origens, separadas por vírgula. Sem essa configuração, o CORS permite requisições de qualquer origem; para publicar a API, configure as origens confiáveis.

## Tecnologias

- React e Vite
- JavaScript, HTML e CSS
- JSON local como fonte inicial dos acontecimentos
- Node.js e Express para a API REST opcional
- PostgreSQL para persistir contas, sessões e favoritos em produção

Os acontecimentos e suas fontes ficam em `src/data/historias.json`; as citações e suas fontes estão em `src/data/citacoes.json`. Visitantes podem continuar usando favoritos locais sem criar conta. Ao entrar, os favoritos locais são mesclados com os da conta, que ficam persistidos pela API. A preferência de tamanho do texto continua salva no navegador. Os créditos e as licenças das imagens de terceiros aparecem junto às respectivas imagens.

## Publicação

O workflow do GitHub Actions publica o conteúdo de `dist` no GitHub Pages quando há alterações na branch `main`. O endereço do site fica na seção **Settings → Pages** do repositório.

O GitHub Pages publica apenas o frontend estático; ele não executa o backend. Para habilitar login no site publicado:

1. Crie um projeto PostgreSQL gratuito no [Neon](https://console.neon.tech/app/projects), de preferência na região `aws-us-east-2` (Ohio), e copie as connection strings poolada (`DATABASE_URL`) e direta (`DATABASE_URL_UNPOOLED`). Use `sslmode=verify-full` nas URLs.
2. No [Render](https://dashboard.render.com), crie um **Blueprint** a partir deste repositório. O arquivo `render.yaml` configura a API; quando solicitado, informe as duas URLs Neon nos campos correspondentes. A migração do schema roda no pre-deploy.
3. Após o deploy, copie o endereço da API no Render e acrescente `/api`, por exemplo `https://historia-hoje-api.onrender.com/api`.
4. No GitHub, abra **Settings → Secrets and variables → Actions → Variables** e crie a variável `VITE_API_URL` com esse endereço.
5. Execute novamente o workflow **Publicar no GitHub Pages** para gerar o site apontando para a API.

Não coloque as connection strings no repositório nem as envie no chat. A API do plano gratuito do Render pode dormir quando fica ociosa, então o primeiro acesso pode demorar; limites dos planos gratuitos podem mudar.
