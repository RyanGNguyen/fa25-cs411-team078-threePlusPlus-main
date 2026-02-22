# Set Up
1. Install uv version 0.8.22. For macOS, Homebrew (4.6.15) installation is also recommended.
2. Run `uv sync` in the command line.
3. Start coding.

# Local Dev Testing
1. Download Docker if necessary
2. Copy dev environment variables to local `.env`
3. Run `docker compose up` in the command line.
4. Open another terminal and run `docker exec -it CONTAINER_NAME mysql -u root -p DEV_DB`
5. Enter `DEV_PASS` when asked for password
6. Start coding.

# Prod Dev Testing
1. [Install the Google Cloud CLI](docs.cloud.google.com/sdk/docs/install)
2. **Authenticate with GCP**: Run `gcloud auth application-default login`