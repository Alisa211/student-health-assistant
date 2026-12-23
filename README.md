# Student health assistant

A rule-based chatbot prototype for practising authentication and private chat history with Express and MySQL. The working API lives in [student-health-bot](student-health-bot/). The interface experiments and [original design notes](docs/design-notes.md) describe ideas beyond the implemented backend.

**Use synthetic data only.** A keyword match can misread a phrase like “no pain”. The prototype cannot diagnose conditions, assess emergencies or provide medical advice. Questions and answers are stored in the development database.

## Run locally

1. Install Node.js 20+ and MySQL 8. Create an empty database named `student_health_dev` and a local MySQL account with access to that database.
2. From the repository root, install dependencies and initialise the tables. Replace `LOCAL_USER` with your MySQL username.

   ```sh
   cd student-health-bot
   npm ci
   mysql -u LOCAL_USER -p student_health_dev < schema.sql
   cp .env.example .env
   ```

3. Set the database credentials and a fresh, random JWT secret in the local `.env`. In PowerShell use `Copy-Item .env.example .env` and run the SQL script in a MySQL client.
4. Run `npm start`. With the example port the service listens on port 5000. Try `GET /api/chat/test` for a route check.

## API

| Method and route | Purpose | Authentication |
| --- | --- | --- |
| POST `/api/auth/register` | Create a test account | Public |
| POST `/api/auth/login` | Sign in and receive a token | Public |
| GET `/api/auth/me` | Read the signed-in identity | Bearer token |
| POST `/api/chat/ask` | Store a question and rule-based response | Bearer token |
| GET `/api/chat/history` | Return the signed-in user’s history | Bearer token |

## Test account isolation

Start the API on port 5000 with a disposable development database. The test creates two synthetic accounts and one question, leaving those records in the database. From a second terminal in `student-health-bot/`, run

```sh
RUN_LOCAL_INTEGRATION=1 node --test test/accounts.test.js
```

In PowerShell, run `$env:RUN_LOCAL_INTEGRATION="1"` followed by `node --test test/accounts.test.js`. Without the opt-in the test is skipped. It checks duplicate registration, wrong passwords, missing authentication and separation of two users’ histories.
