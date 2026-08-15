# SkillGraph — Wexa AI CognoDB Take-Home Assignment

A graph-powered talent discovery application backed by **CognoDB** and the official **Neo4j JavaScript driver**.

## Idea

SkillGraph helps a hiring manager discover candidates for a project by exploring connections between:

- Candidates
- Skills
- Projects
- Companies
- Roles

Instead of treating skills as isolated rows, the graph lets us answer relationship-heavy questions such as:

> "Which candidates have React, have worked on e-commerce projects, and are connected to companies that use Node.js?"

This is a natural graph problem because the useful information is in the paths between entities.

## Why a graph database?

A relational schema could store candidates, skills, projects and companies in separate tables with junction tables. That works for simple lookups, but becomes increasingly awkward when the question spans several relationship types at once.

The graph model makes these traversals first-class:

`Candidate -> HAS_SKILL -> Skill <- REQUIRES_SKILL <- Project <- WORKED_ON <- Candidate`

and:

`Candidate -> WORKED_AT -> Company -> USES_SKILL -> Skill`

Multi-hop candidate discovery can therefore be expressed directly in Cypher without a chain of application-side joins.

## Graph model

```mermaid
graph LR
    C[Candidate] -->|HAS_SKILL| S[Skill]
    C -->|WORKED_ON| P[Project]
    C -->|WORKED_AT| CO[Company]
    C -->|TARGETS_ROLE| R[Role]
    P -->|REQUIRES_SKILL| S
    CO -->|USES_SKILL| S
    P -->|HAS_ROLE| R
```

### Nodes

- `Candidate`: id, name, title, experience, location, bio
- `Skill`: name, category
- `Project`: id, name, domain, description
- `Company`: name, industry
- `Role`: name

### Relationships

- `HAS_SKILL`
- `WORKED_ON`
- `WORKED_AT`
- `TARGETS_ROLE`
- `REQUIRES_SKILL`
- `USES_SKILL`
- `HAS_ROLE`

## Architecture

```text
React + Vite
    |
    | HTTP/JSON
    v
Express API
    |
    | official neo4j-driver
    v
CognoDB (openCypher / Bolt)
```

The server owns all database access. Cypher is parameterised; no user input is concatenated into query strings.

## Project structure

```text
wexa-cognodb-skillgraph/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config.js
│   │   ├── db.js
│   │   ├── queries.js
│   │   ├── routes.js
│   │   └── index.js
│   ├── seed/
│   │   └── seed.js
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup

### 1. Create CognoDB

Create a free CognoDB instance from the CognoDB Cloud console.

Save the generated password immediately because it is shown once.

The connection URI has the form:

```text
bolt+s://<instance-id>.databases.cognodb.cloud
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in:

```env
COGNODB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your-password
PORT=5000
CLIENT_URL=http://localhost:5173
```

Never commit `.env`.

### 3. Install

```bash
npm install
```

### 4. Seed the graph

```bash
npm run seed
```

The seed is idempotent and uses `MERGE`, so it can be run repeatedly.

### 5. Start the application

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Main graph queries

### Candidate search

The application filters candidates by optional skill, location and role. The query uses parameters:

```cypher
MATCH (c:Candidate)
WHERE ($skill = '' OR EXISTS {
  MATCH (c)-[:HAS_SKILL]->(s:Skill)
  WHERE toLower(s.name) = toLower($skill)
})
AND ($location = '' OR toLower(c.location) = toLower($location))
AND ($role = '' OR EXISTS {
  MATCH (c)-[:TARGETS_ROLE]->(r:Role)
  WHERE toLower(r.name) = toLower($role)
})
RETURN c
ORDER BY c.name
LIMIT $limit
```

### Multi-hop traversal

Find candidates connected to a skill through their projects:

```cypher
MATCH (c:Candidate)-[:WORKED_ON]->(p:Project)-[:REQUIRES_SKILL]->(s:Skill)
WHERE toLower(s.name) = toLower($skill)
RETURN DISTINCT c, collect(DISTINCT p.name) AS projects
ORDER BY c.name
```

This is a 2-hop traversal.

### Relationally awkward query

Find candidates whose project experience matches a requested skill AND whose previous company also uses that skill:

```cypher
MATCH (c:Candidate)-[:WORKED_ON]->(p:Project)-[:REQUIRES_SKILL]->(s:Skill),
      (c)-[:WORKED_AT]->(co:Company)-[:USES_SKILL]->(s)
WHERE toLower(s.name) = toLower($skill)
RETURN DISTINCT c, collect(DISTINCT p.name) AS projects, collect(DISTINCT co.name) AS companies
ORDER BY c.name
```

The query expresses a relationship intersection directly: the same `Skill` node connects the candidate's project history and company history.

## API

- `GET /api/health`
- `GET /api/skills`
- `GET /api/roles`
- `GET /api/locations`
- `GET /api/candidates?skill=&role=&location=`
- `GET /api/candidates/:id`
- `GET /api/insights/skill/:skill`

## Error handling

If CognoDB is unreachable, the API returns a JSON error instead of crashing the server. The UI displays a connection/error state and allows retrying.

## Seed data

The included dataset contains realistic candidate, project, company, role and skill relationships. It is intentionally small enough for the CognoDB free tier while being rich enough to demonstrate multi-hop traversal.

## Screenshots

Add screenshots of the running UI here before final submission:

```text
docs/screenshots/dashboard.png
docs/screenshots/candidate-detail.png
```

## Demo

Before submission, deploy the server and client to any free hosting provider, configure the same CognoDB environment variables, and add the live URL here:

```text
Hosted demo: <ADD-YOUR-LIVE-URL>
```

## Screen recording

Record a short 60–120 second walkthrough showing:

1. Dashboard loads.
2. Search/filter candidates.
3. Open candidate details.
4. Show the "Graph insight" section.
5. Briefly explain the graph model and multi-hop query.

## Submission checklist

- [ ] Create CognoDB instance.
- [ ] Put credentials in `.env`.
- [ ] Run `npm install`.
- [ ] Run `npm run seed`.
- [ ] Run `npm run dev`.
- [ ] Verify candidate filters.
- [ ] Verify graph insight.
- [ ] Take 2–3 screenshots.
- [ ] Deploy the application.
- [ ] Add demo URL to README.
- [ ] Record the short walkthrough.
- [ ] Push the repository to GitHub.
- [ ] Email the repository/demo link to Wexa AI.

## Important

AI coding assistants are permitted by the assignment, but you should understand the architecture and be able to explain every part of the implementation during the interview.
