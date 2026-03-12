<a id="readme-top"></a>

<h3 align="center">My Hub of Academia: University Application CRM</h3>

  <p align="center">
    A full-stack university application tracking system that recommends undergraduate and master's programs from top universities based on academic profile inputs.
    <br />
    <br />
    <a href="https://github.com/github_username/repo_name/issues/new?labels=bug&template=bug-report---.md">Report Bug</a>
    &middot;
    <a href="https://github.com/github_username/repo_name/issues/new?labels=enhancement&template=feature-request---.md">Request Feature</a>
  </p>
</div>



<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
  </ol>
</details>



<!-- ABOUT THE PROJECT -->
## About The Project

My Hub of Academia is a university application CRM that tracks undergraduate and master's level programs from top 50 universities. Users input academic information (e.g. intended field of study, standardized test scores, GPA, number of recommendation letters), and the app recommends matching university programs.

Key technical highlights:
- **Relational SQL backend** with a 3NF schema, optimized indexing, transaction isolation for ACID-compliant concurrency, stored procedures, and integrated caching to minimize query latency
- **React frontend** with Clerk-integrated OIDC authentication, Tanstack Query for paginated data fetching and optimistic UI mutations, and `useReducer`/`useCallback` hooks for high-concurrency state management
- **Modular RESTful API** for entity management built for data-heavy views



### Built With

* [![React][React.js]][React-url]
* [![Bootstrap][Bootstrap.com]][Bootstrap-url]



<!-- GETTING STARTED -->
## Getting Started

### Prerequisites

- Node.js v22.20.0
- pnpm (`npm install -g pnpm`)
- Python with [uv](https://github.com/astral-sh/uv) v0.8.22 (macOS: also recommended via Homebrew 4.6.15)
- Docker

### Installation

#### Frontend

1. Install dependencies:
   ```sh
   pnpm i
   ```

#### Backend

1. Install uv v0.8.22. On macOS, Homebrew (4.6.15) installation is also recommended.
2. Sync dependencies:
   ```sh
   uv sync
   ```

### Local Development

1. Copy dev environment variables to a local `.env` file.
2. Start the database:
   ```sh
   docker compose up
   ```
3. In another terminal, open a MySQL shell:
   ```sh
   docker exec -it CONTAINER_NAME mysql -u root -p DEV_DB
   ```
   Enter `DEV_PASS` when prompted.

### Production / GCP

1. [Install the Google Cloud CLI](https://cloud.google.com/sdk/docs/install)
2. Authenticate with GCP:
   ```sh
   gcloud auth application-default login
   ```



<!-- USAGE -->
## Usage

Users enter their academic profile (field of study, test scores, GPA, recommendation letters) and receive ranked university program recommendations based on their inputs.

<p align="right">(<a href="#readme-top">back to top</a>)</p>



<!-- MARKDOWN LINKS & IMAGES -->
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://reactjs.org/
[Bootstrap.com]: https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white
[Bootstrap-url]: https://getbootstrap.com
