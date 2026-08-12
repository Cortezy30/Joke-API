# Joke API

A small REST API built with Node.js and Express that returns programming jokes.
Built as a hands-on project to practice containerizing an application with
Docker and deploying it to AWS Elastic Container Registry (ECR), and to wire
that same workflow into a CI/CD pipeline with GitHub Actions.

## Endpoints

| Method | Path         | Description                          |
|--------|--------------|---------------------------------------|
| GET    | `/`          | Health/status message                 |
| GET    | `/health`    | Health check (used by CI, monitoring) |
| GET    | `/joke`      | Returns one random joke               |
| GET    | `/joke/:id`  | Returns a specific joke by id         |
| GET    | `/jokes`     | Returns the full list of jokes        |

## Running locally

```bash
npm install
npm start
# Server runs on http://localhost:3000
```

## Running tests

```bash
npm test
```

Tests use Jest and Supertest to check each endpoint's status code and response
shape, including the 404 case for an unknown joke id.

## Running with Docker

```bash
docker build -t joke-api .
docker run -p 3000:3000 joke-api
```

## Pushing to AWS ECR (manual)

These are the actual commands behind a manual push -- useful to know even
with the automated pipeline below, since this is what runs under the hood
in CI:

```bash
# Authenticate Docker to your ECR registry
aws ecr get-login-password --region <your-region> \
  | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<your-region>.amazonaws.com

# Build and tag the image for your ECR repo
docker build -t joke-api .
docker tag joke-api:latest <account-id>.dkr.ecr.<your-region>.amazonaws.com/joke-api:latest

# Push it
docker push <account-id>.dkr.ecr.<your-region>.amazonaws.com/joke-api:latest
```

## Automated CI/CD (GitHub Actions -> ECR)

`.github/workflows/docker-ecr.yml` runs on every push and pull request:

1. **Test job** -- installs dependencies and runs the Jest test suite.
2. **Build-and-push job** -- only runs on pushes to `main`, and only after
   the test job passes. It builds the Docker image and pushes it to ECR,
   tagged with both the Git commit SHA and `latest`.

### Setup required before this will run

1. In the repo's **Settings -> Secrets and variables -> Actions**, add:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`

   Use credentials for an IAM user (or role) scoped to the policy below --
   not your root/admin credentials.

2. In `.github/workflows/docker-ecr.yml`, update the `AWS_REGION` and
   `ECR_REPOSITORY` values at the top to match your actual ECR repo.

### Least-privilege IAM policy

`aws/ecr-push-policy.json` contains an IAM policy scoped to only allow
pushing images to this one ECR repository -- not full ECR or AWS access.
Replace `REGION` and `ACCOUNT_ID` in the `Resource` ARN with your own before
attaching it to the IAM user/role used by GitHub Actions.

(`ecr:GetAuthorizationToken` requires `Resource: "*"` -- AWS doesn't support
scoping that specific action to one repository, so that's expected and not
a mistake in the policy.)

## What I'd improve with more time

- Add a `/random` rate limit or caching layer to demonstrate handling
  higher traffic
- Add a multi-stage Docker build to shrink the final image further
- Add integration with a real joke source or a small persistence layer
  (e.g. letting users submit jokes to a database) to extend beyond a
  static list
