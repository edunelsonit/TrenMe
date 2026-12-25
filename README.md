# TrenMe

TrenMe is an interactive digital-skills training platform for Nigerian students, teachers, schools and Ministries, Departments and Agencies (MDAs).

It teaches users how to complete real tasks in Nigeria's commonly used education and government software through guided, web-based simulations that run online or offline. The product removes the risk of practising on live systems and helps institutions train large groups consistently.

## Problem

Students and education officers are often expected to operate platforms such as WAEC CASS, WAEC SSCE and NECO SSCE, but training is limited by:

- Unavailable or unreliable internet access.
- Limited access to real examination and registration portals.
- Mistakes that can affect live student records.
- Time-consuming, repetitive, in-person demonstrations.
- Varying levels of digital literacy.
- Little or no standardised training material for schools and MDAs.

## Solution

TrenMe provides a safe training environment that looks and behaves like familiar Nigerian education and public-sector software.

Users move through realistic tasks step by step, receive contextual guidance and feedback, and can practise repeatedly without damaging real records or making unauthorised submissions.

### Core capabilities

- Guided simulations of portal workflows.
- Step-by-step instructions and interactive hints.
- Spoken voice instructions with optional playback, pause and replay.
- AI assistance that explains screens, answers learner questions and suggests the next step.
- Voice and text assistance for users with low literacy or limited digital experience.
- Context-aware guidance limited to the selected simulation and task.
- Local and state-aware progress tracking.
- Offline access with automatic synchronization when connectivity returns.
- Role-based learning paths for students, teachers, data officers and administrators.
- Practice assessments and performance reports.
- Institution-wide onboarding, monitoring and reporting.
- Bilingual or multilingual support, beginning with English and Nigerian Pidgin.

### Voice and AI assistant

The TrenMe assistant helps users understand what to do and why, rather than completing tasks for them in a live system.

- Reads instructions aloud in clear, simple language.
- Supports text and voice questions.
- Explains validation messages and common errors.
- Highlights or describes the next required action.
- Adapts guidance to the user's role and progress.
- Uses Nigerian English and Nigerian Pidgin in supported modules.
- Provides downloadable or cached guidance for offline use where possible.

AI responses must be fact-grounded in approved portal workflows and reviewed educational content. Sensitive student or examination information must not be sent to external AI services without explicit institutional consent and appropriate safeguards.

## Initial training modules

- WAEC CASS capture and management.
- WAEC SSCE registration and result workflows.
- NECO SSCE registration and result workflows.
- JAMB-related application and admission processes.
- Ministry and MDA administrative portals.
- General digital literacy, such as email, file management and secure account use.

## Target users

### Students

Learn to navigate education portals confidently, practise high-risk tasks, and develop useful digital skills for school and work.

### Schools

Give teachers and designated officers a standard, repeatable training process and monitor their readiness before access to production systems is granted.

### MDAs and education agencies

Deploy approved simulations to staff and partner schools, reduce avoidable data-entry errors, and measure training completion across locations.

## How it works

1. The institution creates a training workspace or selects a pilot module.
2. Learners are assigned a role-specific learning path.
3. TrenMe presents realistic screens and guided tasks.
4. Learners practise, receive immediate feedback and retry where necessary.
5. Administrators view completion, accuracy and readiness reports.
6. Progress synchronises when the device is online.

## Product principles

- Offline-first for areas with unreliable internet access.
- Mobile-friendly and suitable for low-bandwidth devices.
- Safe practice environments clearly separate from live government or examination portals.
- Privacy by default, with minimal collection of personal data.
- Accessible interfaces for varied skill levels.
- Institutional control over users, content and reports.

## Planned technology

- Frontend: React and TypeScript.
- Backend: Node.js.
- Data: offline-capable local storage with optional cloud synchronization.
- Deployment: web app, with an installable or progressive-web-app experience where appropriate.

## Project structure

The React and TypeScript WAEC CASS prototype lives in `apps/web/` and the Node.js API in `apps/api/`. The earlier static prototype remains in `backend/` and `frontend/`. For the recommended multi-module structure, see [the project structure guide](docs/project-structure.md).

## Recommended pilot

Start with one high-value workflow: WAEC CASS entry and correction.

The pilot should cover a representative school, both trained staff and examination officers, and measurable outcomes such as:

- Completion rate.
- Time to complete a task.
- Number of retries and errors.
- Readiness before using the live system.
- User satisfaction and staff confidence.

## Commercial model

Potential offerings include:

- Per-school annual subscriptions.
- State or MDA-wide deployments.
- Sponsored student access.
- Custom portal simulations.
- Training administration and reporting.
- Implementation and train-the-trainer support.

TrenMe is being developed by Nelsonict Services Limited.

## WAEC CASS prototype

A React and TypeScript WAEC CASS prototype is available in `apps/web/`, with a small Node.js API in `apps/api/`. It demonstrates:

- A guided student-registration workflow with introduction, learner details, subject selection, and review.
- Required field validation and editable selections.
- Local draft saving and a practice completion summary.
- Spoken step instructions through browser text-to-speech.
- A contextual practice assistant with suggested questions.
- Workspace overview and learner progress views.
- The classic WAEC desktop design with Windows-style menus, ribbon commands, crest background, status bar, and taskbar.
- Responsive layouts and a read-only sample data API.

The prototype does not write to the supplied SQLite database or connect to WAEC. Use fictional information only; drafts are saved in the browser on the current device.

To run the prototype (Node.js 20 or newer):

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`. The Node API runs at `http://localhost:3001` and is proxied by the Vite development server.

To create a production frontend build:

```powershell
npm run build
```

The earlier static prototype remains in `frontend/` and its Python server in `backend/` for reference during the transition.
