# Single entry point. Requires only Docker and Make (docker compose v2 or docker-compose 1.29).
COMPOSE := $(shell docker compose version >/dev/null 2>&1 && echo "docker compose" || echo docker-compose)
export DOCKER_BUILDKIT := 1
export COMPOSE_DOCKER_CLI_BUILD := 1
export GIT_COMMIT := $(shell git rev-parse --short HEAD 2>/dev/null || echo dev)

DEV := $(COMPOSE) -f compose.yaml -f compose.dev.yaml
PROD := $(COMPOSE) -f compose.yaml -f compose.prod.yaml
TOOLS_COMPOSE := $(COMPOSE) -f compose.yaml --profile tools
TOOLS := $(TOOLS_COMPOSE) run --rm tools
E2E := $(COMPOSE) -p debian-os-e2e -f compose.yaml -f compose.test.yaml
export HOST_UID := $(shell id -u)
export HOST_GID := $(shell id -g)

.DEFAULT_GOAL := help
.PHONY: help dev up down logs tools-image test lint e2e trust vendor-assets

help: ## List available commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-14s %s\n", $$1, $$2}'

dev: ## Start the dev environment (Vite + HMR) at https://os.localhost
	$(DEV) up --build --renew-anon-volumes

up: ## Build and start the production image in the background
	$(PROD) up -d --build

down: ## Stop every environment
	-$(DEV) down --remove-orphans
	-$(PROD) down --remove-orphans

logs: ## Follow logs of the running stack
	$(PROD) logs -f

tools-image:
	$(TOOLS_COMPOSE) build tools

test: tools-image ## Run unit tests (TypeScript) in Docker
	$(TOOLS) pnpm test

lint: tools-image ## Run ESLint, Prettier check and type checking in Docker
	$(TOOLS) pnpm lint

e2e: ## Run Playwright end-to-end tests against the production build
	@mkdir -p e2e/artifacts
	$(E2E) up -d --build caddy
	$(E2E) build e2e
	$(E2E) run --rm e2e $(E2E_ARGS); status=$$?; $(E2E) down --remove-orphans; exit $$status

trust: ## Export Caddy's local CA so the browser trusts https://os.localhost
	@id=$$($(PROD) ps -q caddy || $(DEV) ps -q caddy); \
	if [ -z "$$id" ]; then echo "Start the stack first (make up or make dev)."; exit 1; fi; \
	docker cp $$id:/data/caddy/pki/authorities/local/root.crt ./caddy-local-root.crt && \
	echo "Saved ./caddy-local-root.crt" && \
	echo "Import it as a trusted authority in your browser (Settings > Certificates) or system:" && \
	echo "  sudo cp caddy-local-root.crt /usr/local/share/ca-certificates/ && sudo update-ca-certificates"

vendor-assets: ## Re-download third-party icons/wallpapers listed in tooling/vendor/assets.manifest
	sh tooling/vendor/vendor-assets.sh
