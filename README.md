# Storager — Frontend (Angular)

SPA do Storager para controle de estoque, contagens, categorias, usuários,
permissões, notificações e tutoriais guiados.

## Requisitos

- Node.js 24+
- npm 10+

## Configuração

```bash
cp .env.example .env
```

Variáveis principais:

| Variável | Descrição |
|---|---|
| `BACKEND_URL` | URL do backend usada pelo proxy `/api/v1` (dev) e pelo Nginx (prod). |
| `NG_CLI_ANALYTICS` | Desativa telemetria do Angular CLI. |
| `CHOKIDAR_USEPOLLING` | Habilita polling em containers (necessário em Docker). |

## Desenvolvimento local

```bash
npm ci
npm start
```

A aplicação sobe em `http://localhost:4200` e encaminha `/api/v1` para
`BACKEND_URL` (padrão `http://localhost:8080`).

## Testes e build

```bash
npm test -- --watch=false
npm run build
```

O build de produção é gerado em `dist/frontend/browser`.

## Docker

### Desenvolvimento

```bash
docker build -f Dockerfile.dev -t storager-frontend-dev .
docker run --rm -p 4200:4200 -e BACKEND_URL=http://backend:8080 \
  -v "$PWD:/app" -v /app/node_modules storager-frontend-dev
```

### Produção

```bash
docker build -f Dockerfile.prod -t storager-frontend .
docker run --rm -p 8080:80 -e BACKEND_URL=http://backend:8080 storager-frontend
```

O Nginx serve a SPA e encaminha `/api/` para `BACKEND_URL`, mantendo frontend
e API na mesma origem.

### Compose de produção

O `docker-compose.yml` usa a network externa compartilhada com o backend:

```bash
./start.sh
```

O `start.sh` garante a network compartilhada e executa `docker compose up -d
--build`. O frontend publica a porta `8080` no host e acessa o backend pelo
alias interno `backend:8080`.

## CI/CD

O workflow `.github/workflows/deploy.yml` executa em pushes para `main` e também
pode ser disparado manualmente.

Ele:

1. instala o `cloudflared`;
2. abre SSH em `ssh.ivandev.cloud` via Cloudflare Access/Tunnel;
3. entra na pasta deste repositório no servidor;
4. atualiza o repositório para `origin/main`;
5. entra no diretório e executa `./start.sh`, que garante a network e roda
   `docker compose up -d --build`.

Cada repositório possui seu próprio workflow e faz deploy apenas de si mesmo.

### Pré-requisitos no servidor

- repositórios clonados nos caminhos configurados;
- `git`, Docker, Docker Compose e `flock` instalados;
- usuário SSH com acesso ao Docker;
- túnel Cloudflare configurado para SSH em `ssh.ivandev.cloud`;
- service token do Cloudflare Access autorizado na aplicação SSH.

### Secrets do GitHub

| Nome | Descrição |
|---|---|
| `SSH_USER` | Usuário SSH do servidor. |
| `SSH_PRIVATE_KEY` | Chave privada SSH usada pelo deploy. |
| `SSH_KNOWN_HOSTS` | Opcional: host key do servidor para validação estrita. |
| `CF_ACCESS_CLIENT_ID` | Client ID do service token do Cloudflare Access. |
| `CF_ACCESS_CLIENT_SECRET` | Client Secret do service token. |

### Variables do GitHub

| Nome | Padrão |
|---|---|
| `DEPLOY_HOST` | Obrigatória. Ex.: `ssh.ivandev.cloud` |
| `DEPLOY_PATH` | Obrigatória. Ex.: `/opt/storager/frontend` |
| `DEPLOY_NETWORK` | Obrigatória. Ex.: `storager-net` |

## Estrutura

```text
src/app/components/   componentes compartilhados
src/app/modules/      páginas por domínio (login, dashboard, estoque, contagem, configurações)
src/app/services/     clientes HTTP e estado de autenticação
src/styles.css        tokens e estilos globais
public/               ícones, manifest e favicon
deploy/               template do Nginx para produção
```
