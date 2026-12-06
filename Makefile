.PHONY: install lint test deploy

install:
	npm ci

lint:
	npm run lint

test:
	npm test

deploy:
	rm -f function.zip
	zip -r function.zip index.js src consultants.json package.json package-lock.json
	@yc serverless function version create \
		--function-name booking \
		--runtime nodejs22 \
		--entrypoint index.handler \
		--memory 128m \
		--execution-timeout 10s \
		--environment CALDAV_URL=$(CALDAV_URL),CALDAV_USER=$(CALDAV_USER),CALDAV_PASSWORD=$(CALDAV_PASSWORD) \
		--source-path function.zip
