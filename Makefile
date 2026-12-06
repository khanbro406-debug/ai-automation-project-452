ifeq ($(OS),Windows_NT)
REMOVE_FUNCTION_ARCHIVE = cmd /c if exist function.zip del /f /q function.zip
else
REMOVE_FUNCTION_ARCHIVE = rm -f function.zip
endif

.PHONY: install lint test deploy

install:
	npm ci

lint:
	npm run lint

test:
	npm test

deploy:
	$(REMOVE_FUNCTION_ARCHIVE)
	zip -r function.zip index.js src consultants.json package.json package-lock.json
	@yc serverless function version create \
		--function-name booking \
		--runtime nodejs22 \
		--entrypoint index.handler \
		--memory 128m \
		--execution-timeout 10s \
		--environment CALDAV_URL=$(CALDAV_URL),CALDAV_USER=$(CALDAV_USER),CALDAV_PASSWORD=$(CALDAV_PASSWORD),ALLOWED_ORIGIN=https://hexlet-components.github.io \
		--source-path function.zip
