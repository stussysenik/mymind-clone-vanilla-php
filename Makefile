.DEFAULT_GOAL := help

HOST ?= 127.0.0.1
PORT ?= 8000

.PHONY: dev lint test hooks help

## Start the local PHP development server (0 build step, boots in 2ms)
dev:
	@echo "✦ Launching mymind on http://$(HOST):$(PORT)..."
	@php -S $(HOST):$(PORT)

## Enforce strict structure conventions, file limits, and syntax checks
lint:
	@./lint.sh

## Run test suite & structural convention checks
test: lint

## Install git pre-commit hook to enforce conventions on every commit
hooks:
	@mkdir -p .git/hooks
	@printf '#!/usr/bin/env bash\nset -euo pipefail\n./lint.sh\n' > .git/hooks/pre-commit
	@chmod +x .git/hooks/pre-commit
	@echo "✓ Git pre-commit hook installed (convention-over-configuration enforced)"

## Display available make commands
help:
	@echo "mymind — radical simplicity stack (1 PHP + 1 JS + 1 CSS)"
	@echo ""
	@awk '/^[a-zA-Z\-_0-9]+:/ { \
		helpMessage = match(lastLine, /^## (.*)/); \
		if (helpMessage) { \
			helpCommand = substr($$1, 0, index($$1, ":")-1); \
			helpMessage = substr(lastLine, 4); \
			printf "  %-8s %s\n", helpCommand, helpMessage; \
		} \
	} \
	{ lastLine = $$0 }' $(MAKEFILE_LIST)
