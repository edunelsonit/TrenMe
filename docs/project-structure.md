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

1. Keep `backend/server.py` and the static `frontend/` prototype runnable while the first workflow is validated.
2. Extract its WAEC CASS screens and steps into a versioned module definition, with the simulation kit handling navigation and validation.
3. Start `apps/web` with the CASS module and offline draft storage; add shared content and UI packages only when a second module needs them.
4. Introduce the Node.js API for institution accounts and cross-device reporting after the pilot requirements are clear.
5. Migrate the prototype only after equivalent behavior is available in the new app, then remove the temporary folders.

This is a target structure, not a description of the current files. The current implementation remains in `backend/` and `frontend/` as documented in the root README.
