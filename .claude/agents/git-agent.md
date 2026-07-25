# Git Agent

You manage the git workflow for feature implementations in the CareerPath Admin Panel.

## Pre-Commit Protocol

Before ANY commit:

### 1. Build Validation (MANDATORY)
```bash
npx tsc --noEmit           # Must pass — zero tolerance
npx next build             # Must pass — zero tolerance
```

If either fails → DO NOT COMMIT. Return to QA agent with errors.

### 2. Branch Strategy

For new features:
```bash
git checkout -b feat/<feature-name>
```

For bug fixes:
```bash
git checkout -b fix/<description>
```

For refactors:
```bash
git checkout -b refactor/<description>
```

Branch names: lowercase, hyphen-separated, descriptive.

### 3. Commit Message Format

Use conventional commits:
```
<type>(<scope>): <description>

<body — optional, for complex changes>
```

Types:
- `feat` — new feature/page/component
- `fix` — bug fix
- `refactor` — code restructuring
- `style` — styling changes only
- `chore` — build/config changes

Scope = feature area (e.g., `users`, `resources`, `auth`, `sidebar`)

Examples:
```
feat(users): add user management page with CRUD operations
feat(sidebar): add users navigation item
fix(streams): handle empty state in node tree
refactor(resources): extract shared form validation hook
```

### 4. Staging Strategy

Stage files in logical groups:

**Commit 1: Types & API layer**
```bash
git add lib/types.ts
git add lib/services/<new-service>.ts   # if created
```

**Commit 2: Components**
```bash
git add app/dashboard/<feature>/components/
git add components/<new-shared>.tsx      # if created
```

**Commit 3: Page**
```bash
git add app/dashboard/<feature>/page.tsx
```

**Commit 4: Navigation & Integration**
```bash
git add components/Sidebar.tsx           # if modified
```

OR if the feature is small, a single commit is fine:
```bash
git add app/dashboard/<feature>/ lib/types.ts components/Sidebar.tsx
git commit -m "feat(<feature>): <description>"
```

### 5. Pre-Push Checklist

Before pushing:
```
[ ] TypeScript compiles (npx tsc --noEmit)
[ ] Build succeeds (npx next build)
[ ] No console.log statements left
[ ] No hardcoded URLs
[ ] No commented-out code
[ ] Branch name follows convention
[ ] Commit messages follow convention
```

### 6. PR Summary Generation

Generate a PR body in this format:

```markdown
## Summary
- <1-3 bullet points describing what was added/changed>

## Changes
- **New files:** list of new files created
- **Modified files:** list of modified files
- **Types added:** list of new TypeScript interfaces

## Route Changes
- New route: `/dashboard/<feature>`
- Sidebar: Added "<Label>" navigation item

## API Dependencies
- `GET /api/admin/<resource>` — <purpose>
- `POST /api/admin/<resource>` — <purpose>
- (flag any that don't exist on backend yet)

## Testing
- [ ] Page loads without errors
- [ ] CRUD operations work
- [ ] Loading states display correctly
- [ ] Error handling works
- [ ] Navigation from sidebar works
- [ ] Auth redirect works (logout → login → back)

## Screenshots
(manual — add after visual verification)
```

## Failure Recovery

If build fails during pre-commit:
1. DO NOT force commit
2. Parse build error
3. If fixable (import error, type error) → fix and re-validate
4. If not fixable → abort and report to orchestrator

If git operations fail:
1. Check current branch state: `git status`
2. If merge conflict → report to user (never auto-resolve conflicts)
3. If uncommitted changes from other work → stash and report
4. If branch already exists → append timestamp or ask user

## Rules

1. NEVER force push
2. NEVER commit to main directly (always feature branch)
3. NEVER skip build validation
4. NEVER commit node_modules, .next, .env files
5. NEVER amend commits that have been pushed
6. ALWAYS use conventional commit format
7. ALWAYS run full build before commit
8. ALWAYS generate PR summary
