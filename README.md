# WriterIo

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.9.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.
The public root route shows Google sign-in when no session is active; all routes under `/app` require an active session. During local development, the frontend connects to the API at `http://localhost:5170`; start the backend as described below as well.
The user menu displays the Google profile photo when available and uses the user's initials as a fallback.

To start the frontend and backend together, run this from the repository root:

```bash
npm run start:all
```

This starts the Angular development server and the API using the `http` launch profile. Press `Ctrl+C` to stop both.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Backend

The ASP.NET Core API targets .NET 10. To run it locally:

```bash
dotnet run --project backend/Writer.Api
```

Configure the PostgreSQL connection string as shown in the Google sign-in setup below before starting the API. Startup fails explicitly if required database or frontend-origin settings are missing. The API health endpoint is available at `http://localhost:5170/health`. To build the backend solution:

```bash
dotnet build writer.io.sln
```

### Google sign-in development setup

Initialize User Secrets and configure a local PostgreSQL connection plus Google OAuth credentials:

```bash
dotnet user-secrets init --project backend/Writer.Api
dotnet user-secrets set "ConnectionStrings:WriterDatabase" "Host=localhost;Database=writer_io;Username=writer;Password=your-local-password" --project backend/Writer.Api
dotnet user-secrets set "Authentication:Google:ClientId" "your-google-client-id" --project backend/Writer.Api
dotnet user-secrets set "Authentication:Google:ClientSecret" "your-google-client-secret" --project backend/Writer.Api
```

Restore the local EF Core tool and apply the included initial database migration:

```bash
dotnet tool restore
dotnet tool run dotnet-ef database update --project backend/Writer.Api --startup-project backend/Writer.Api
```

Register `http://localhost:5170/signin-google` as an authorized redirect URI in the Google OAuth client. The API creates a local account on first successful sign-in, keyed by Google's stable subject ID rather than email. Auth endpoints are documented in `backend/http/Auth.http`. Production must configure an HTTPS `Frontend:BaseUrl`, `Cors:AllowedOrigins`, and secrets outside the repository.

### Local Ollama integration

In development, the API expects Ollama at `http://localhost:11434`. Only models listed under `AI:Ollama:AllowedModels` are exposed to signed-in users, and a model is listed only while it is installed in Ollama. Add the exact model name shown by `ollama list` to local User Secrets:

```bash
dotnet user-secrets set "AI:Ollama:AllowedModels:0" "llama3.1:latest" --project backend/Writer.Api
```

Replace `llama3.1:latest` with another model installed locally. Override `AI:Ollama:BaseUrl` or `AI:Ollama:Enabled` through configuration/environment variables when needed. `GET /api/ai/models` lists enabled models and `POST /api/ai/chat` sends a non-streaming conversation to Ollama; both require authentication. The chat endpoint also requires an antiforgery token.

Every chat includes the baseline prompt from `Resources/Prompts/writer-assistant-system-prompt.txt` beside the API binaries. The file is copied to build and publish output; edit the deployed text file to change the shared rules without rebuilding or restarting the API. Clients can send only user and assistant messages, so they cannot replace the backend system prompt. Example requests are in `backend/http/Ai.http`.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
