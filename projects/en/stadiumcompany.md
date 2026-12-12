---
description: "Supervised Personal Project: a dual-platform questionnaire management application."
longDescription: "Complete questionnaire management application developed in C# (Avalonia UI) and PHP (Laravel), sharing a PostgreSQL database. Project completed as part of the PPE of the BTS SIO SLAM."
---

## About {#about}

StadiumCompany is my Supervised Personal Project (PPE), completed as part of the BTS SIO, SLAM option, in the second year.
It is an evaluation questionnaire management application developed on two platforms: a desktop application in C# and a web interface in Laravel, sharing the same PostgreSQL database.

Managing questionnaires in an educational or evaluation context often relies on online tools that are poorly suited to offline use or advanced customization.
The identified need was a cross-platform application to create, administer and take questionnaires, with data persistence and access from a browser as well as from a workstation.

The project was conducted independently with an iterative approach inspired by the Agile method, from December 2025 to March 2026.

## Features {#features}

The application covers the whole life cycle of a questionnaire, from its creation to taking it and analyzing the results.

**Main features:**

- **Authentication**: sign-up and login on both platforms
- **CRUD management** (Create, Read, Update, Delete): creation, editing and deletion of questionnaires, questions and answers
- **Question types**: true/false or multiple choice with weighting
- **Publishing and fork**: sharing and duplication of questionnaires between users
- **Player mode**: interactive quiz-taking with real-time scoring
- **PDF generation**: export of questionnaires as PDF
- **Light/dark theme**: interface customization on both platforms
- **Internationalization**: available in French and English

## Tech stack {#stack}

The project relies on two distinct platforms sharing the same database:

| Component | Technology                          |
| --------- | ----------------------------------- |
| Database  | PostgreSQL                          |
| Desktop   | C# / .NET 8.0, Avalonia UI 11       |
| Web       | PHP 8.2, Laravel 12, Tailwind CSS 4 |

## Database {#database}

Both applications share a common PostgreSQL database. The relational schema links the following entities:

```
users (0,n)              ────   creates      ────  (1,1) questionnaires
themes (0,n)             ────   categorizes  ────  (1,1) questionnaires
questionnaires (1,1)     ────   contains     ────  (0,n) questions
questions (1,1)          ────   offers       ────  (0,n) answers
users (1,1)              ────   owns         ────  (0,1) user_preferences
users (0,n)              ────   submits      ────  (1,1) quiz_submissions
questionnaires (0,n)     ────   evaluates    ────  (1,1) quiz_submissions
quiz_submissions (1,1)   ────   details      ────  (0,n) quiz_answers
users (0,n)              ────   writes       ────  (1,1) question_feedbacks
questions (0,n)          ────   receives     ────  (1,1) question_feedbacks
users (0,n)              ────   generates    ────  (1,1) activity_logs
```

The SQL scripts that create the schema (`schema.sql`) and insert the initial data (`insert.sql`) are available at the root of the project.

## Desktop application {#desktop}

### Overview

The desktop application is developed in C# with Avalonia UI, a cross-platform framework compatible with Windows, Linux and macOS.
Avalonia UI was chosen for its ability to share a single C# codebase across the three OSes, where WPF (the Microsoft alternative) is limited to Windows.
It was designed to offer a complete experience for managing and taking questionnaires without requiring an internet connection, communicating directly with the PostgreSQL database.

### Architecture

The project follows an **MVC** architecture (Model-View-Controller — separation between the data, the display and the control logic) with a **DAL** data access layer (Data Access Layer — an intermediate layer that isolates the application from the database) based on the Repository pattern:

```
desktop/
├── Models/          # Entities (User, Questionnaire, Question, Answer, Theme, UserPreferences, ActivityLog)
├── DAL/             # Repositories + Database.cs
├── Views/           # Avalonia views (AXAML)
├── Services/        # LocalizationManager, PdfGenerator, ActivityLogger
└── Resources/       # Translation files (fr/en)
```

### User interface

The interface was designed from scratch with Avalonia UI and the **MVVM** pattern (Model-View-ViewModel — a variant of MVC where the ViewModel handles the state and the binding between the view and the model), ensuring a clear separation between business logic and presentation.
Navigation is organized between the main views: questionnaire list, creation, guided taking and results.
The forms are dynamic and adapt to the number and type of questions.

### Questionnaire management

The management module allows full CRUD on questionnaires: creation with title, description and questions (multiple choice or true/false), editing and deletion.
Taking a questionnaire step by step records the answers in real time, with automatic score calculation and the result displayed at the end of the session.

### Statistics and history

The application displays the detailed results of each session: score obtained, success rate, and correct or incorrect answers.
The session history can be browsed per questionnaire, with persistent storage in the PostgreSQL database.

### Technology details

| Component      | Version   |
| -------------- | --------- |
| .NET           | 8.0       |
| Avalonia UI    | 11.2.5    |
| FluentAvalonia | 2.4.1     |
| Npgsql         | 8.0.5     |
| BCrypt.Net     | 4.0.3     |
| QuestPDF       | 2025.12.3 |

### Desktop installation

**Prerequisites:** [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) and a configured PostgreSQL (see [Full installation](#install)).

1. Configure the PostgreSQL connection string in `DAL/Database.cs`
2. Restore the dependencies and run the application:

```bash
cd desktop
dotnet restore
dotnet run
```

For development with hot reload:

```bash
dotnet watch
```

## Web application {#web}

### Overview

The web interface is built with Laravel 12 and Tailwind CSS, offering remote access to the questionnaires from any modern browser.
Laravel was chosen for its complete ecosystem (authentication, ORM, migrations, API) and its MVC convention that naturally structures the code without excessive configuration.
It complements the desktop application by providing a centralized view of the results and by exposing a [REST API](/en/project/moxon#rest) consumed by the C# part.

### Architecture

The project follows an MVC architecture (see [Desktop application > Architecture](#desktop)) with a service layer for the business logic:

```
web/
├── app/
│   ├── Http/
│   │   ├── Controllers/    # Dashboard, Questionnaire, Quiz, Pdf, Theme, UserPreferences
│   │   └── Requests/       # Form Request validation
│   ├── Models/             # Eloquent models
│   ├── Services/           # QuestionnaireService, QuizService, QuizScoringService, ActivityLogService, QuestionFeedbackService
│   ├── Enums/              # Type enums
│   └── Policies/           # Authorization policies
├── resources/views/        # Blade templates
├── routes/                 # web.php, auth.php
└── database/migrations/    # Migrations
```

### Authentication

The authentication system relies on Laravel Breeze (an official starter kit providing ready-to-use authentication: preconfigured routes, controllers and views), offering sign-up, login and logout.
The routes are protected by middleware (filters run before each request to check access), restricting navigation to logged-in users.
Passwords are hashed with bcrypt and the forms are protected against [CSRF](/en/help/hacking/web#csrf) attacks (Cross-Site Request Forgery — fraudulent requests sent on behalf of an authenticated user without their consent).

### Web interface

The interface uses the Blade templating engine with Tailwind CSS and Alpine.js for client-side interactivity.
Secure navigation is organized between the main pages: login, dashboard, questionnaire details and results.
The forms are validated server-side through Laravel's Form Requests.

### REST API and interoperability

The application exposes a [REST API](/en/project/moxon#rest) secured with Laravel Sanctum (a lightweight API token authentication system, suited to SPAs and mobile applications).
The endpoints allow reading and writing questionnaires and results, ensuring interoperability between the web part and the C# desktop application.
The PostgreSQL database is shared between the two components of the project.

### Statistics and results

The dashboard centralizes the results of all questionnaires: scores, success rates and history per user.
The queries are optimized through Eloquent ORM (Object-Relational Mapping — an interface that makes it possible to manipulate the database through PHP objects instead of raw SQL queries) to aggregate the data efficiently.

### Technology details

| Component      | Version |
| -------------- | ------- |
| PHP            | 8.2+    |
| Laravel        | 12      |
| Tailwind CSS   | 4.1     |
| Alpine.js      | 3.4     |
| Vite           | 7.0     |
| DomPDF         | 3.1     |
| Laravel Breeze | 2.3     |

### Web installation

**Prerequisites:** [PHP 8.2+](https://www.php.net/), [Composer](https://getcomposer.org/), [Node.js](https://nodejs.org/) and a configured PostgreSQL (see [Full installation](#install)).

1. Configure the PostgreSQL connection in the `.env` file (`DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `DB_PORT`)
2. Run the full installation (composer install, .env, key:generate, migrations, npm install, npm build):

```bash
cd web
composer setup
```

To start the development server (Laravel, queue, logs and Vite in parallel):

```bash
composer dev
```

To run the tests:

```bash
composer test
```

## Full installation {#install}

**Global prerequisites:**

- [PostgreSQL](https://www.postgresql.org/) installed and running
- [Git](https://git-scm.com/) to clone the repository
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) for the desktop application
- [PHP 8.2+](https://www.php.net/), [Composer](https://getcomposer.org/) and [Node.js](https://nodejs.org/) for the web application

**1. Clone the project:**

```bash
git clone https://github.com/20syldev/stadiumcompany.git
cd stadiumcompany
```

**2. Create the PostgreSQL user and database:**

```sql
CREATE USER stadiumcompany WITH PASSWORD 'stadiumcompany';
CREATE DATABASE stadiumcompany OWNER stadiumcompany;
```

**3. Run the SQL scripts located at the root of the project:**

```bash
psql -U stadiumcompany -d stadiumcompany -f schema.sql
psql -U stadiumcompany -d stadiumcompany -f insert.sql
```

**4. Launch the application of your choice:**

- **Desktop**: configure `DAL/Database.cs`, then `cd desktop && dotnet restore && dotnet run`
- **Web**: configure the `.env`, then `cd web && composer setup && composer dev`

The details of each installation are available in the [Desktop application](#desktop) and [Web application](#web) sections.

## Project timeline {#timeline}

The development went through four phases, from December 2025 to March 2026:

| Phase             | Period        | Work done                                                                                                           |
| ----------------- | ------------- | ------------------------------------------------------------------------------------------------------------------- |
| Design            | December 2025 | Needs analysis, mockups, technical architecture, database modeling, Git initialization                              |
| Core development  | January 2026  | Avalonia + Laravel project, PostgreSQL connection, questionnaire CRUD, quiz-taking module, authentication, REST API |
| Results and stats | February 2026 | Results module, statistics, history, ergonomics, web dashboard, Eloquent optimization                               |
| Finishing         | March 2026    | Functional tests, bug fixes, query optimization, documentation, C# ↔ Laravel interoperability                       |

The project was conducted completely independently with an iterative approach inspired by the Agile method. Each feature was split into precise tasks, with regular reviews to adjust the priorities.
