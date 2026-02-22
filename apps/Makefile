PROJECT := model-genius-424521-f3

.PHONY: auth deploy

auth:
	gcloud auth login

deploy:
	gcloud app deploy ./$(SERVICE)/app.yaml --project $(PROJECT)