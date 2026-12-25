# Project structure

TrenMe is moving from a single-workflow WAEC CASS prototype toward a multi-module, offline-capable training platform. The structure below keeps each training simulation self-contained while giving shared learning, sync, accessibility, and institution features a clear home.

## Recommended structure

```text
trenme/
├── apps/
│   ├── web/                         # React + TypeScript learner and admin application
│   │   ├── public/                  # PWA manifest, icons, static assets
│   │   └── src/
│   │       ├── app/                 # Routing, app shell, providers
│   │       ├── features/            # Product areas: practice, progress, reports, workspace
│   │       ├── modules/             # Simulation UI, grouped by training module
│   │       │   ├── waec-cass/
│   │       │   ├── waec-ssce/
│   │       │   ├── neco-ssce/
│   │       │   └── digital-literacy/
│   │       ├── shared/              # Reusable UI, hooks, utilities
│   │       ├── data/                # API clients and local repositories
│   │       └── styles/
│   └── api/                         # Node.js API when the hosted backend is introduced
│       └── src/
│           ├── modules/             # Users, institutions, content, progress, reporting
│           ├── services/            # Auth, sync, storage, assistant adapters
│           └── shared/              # Configuration, middleware, common types
├── packages/
│   ├── simulation-kit/              # Reusable workflow runner, validation, hints
│   ├── content-schema/              # Versioned types and validation for simulation content
│   ├── offline-sync/                # Queue, conflict handling, retry logic
│   └── ui/                          # Shared accessible design system
├── content/
│   └── simulations/
│       ├── waec-cass/               # Workflow definitions, guidance, assessment, translations
│       ├── waec-ssce/
│       └── neco-ssce/
├── database/
│   ├── source/                      # Supplied or reference databases; read-only inputs
│   ├── migrations/                  # App-owned schema migrations
│   └── seeds/                       # Safe demo data only
├── backend/                         # Existing Python prototype server (temporary)
├── frontend/                        # Existing static prototype (temporary)
├── screenshots/                    # Reference captures grouped by module
├── docs/                            # Architecture, content authoring, privacy, operations
├── scripts/                         # Import, validation, and local development helpers
└── README.md
```

## Boundaries

- **Simulation modules own their workflows.** Each module supplies screen states, step instructions, validation rules, feedback, and assessment criteria through the shared simulation kit. Portal-specific behavior should not leak into the app shell.
- **Content is versioned and reviewable.** Keep approved guidance, translations, and workflow definitions separate from rendering code. The assistant should retrieve answers only from the selected module's approved content.
- **Local and hosted data have separate responsibilities.** The browser stores drafts and a sync queue for offline practice. The API owns institution accounts, assignments, and shared reporting. Keep the supplied WAEC database as a reference input; do not treat it as the future production schema or write training records into it.
- **Sensitive data stays out of assistant payloads.** Send the assistant the current module, step, and approved guidance needed to explain the task, not learner records.
- **Shared capabilities stay reusable.** Authentication, role checks, accessibility, localization, progress tracking, and sync belong in shared packages or platform features rather than duplicated module implementations.

## Practical migration

1. The React/TypeScript app and Node API now provide the first WAEC CASS practice flow; the static `frontend/` and Python `backend/` remain available as references.
2. Extract workflow steps, approved guidance, and assessment rules into versioned module content as the second simulation is planned.
3. Add shared simulation and content packages when another module needs the same behavior; keep browser drafts local while validating the pilot.
4. Introduce institutional accounts and cross-device reporting after pilot requirements and privacy controls are agreed.
5. Remove the legacy prototype folders after their reference material and behavior have been carried forward.

This is a target structure. The first React/TypeScript and Node.js implementation has started in `apps/web/` and `apps/api/`; the full package and content boundaries can be introduced as modules are added.
