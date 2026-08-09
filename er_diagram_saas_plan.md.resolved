# ER Diagram SaaS — Complete Feature Plan

> **Inspiration**: dbdiagram.io (structural code-to-diagram approach) + Lucidchart (premium customizable UI) + draw.io (flexibility)
> **Stack**: Express 5 + Prisma 7 + TypeScript 6 + PostgreSQL

---

## 1. Product Vision

A SaaS ER diagram tool where users write DBML-like code (like dbdiagram.io) AND visually drag-drop tables (like Lucidchart). Features include animated relationship paths on hover, customizable themes, real-time collaboration, SQL import/export, and team workspaces — all behind a freemium subscription model.

---

## 2. Existing Foundation (✅ Done)

| Module | Status |
|--------|--------|
| Auth (Firebase + JWT) | ✅ |
| User CRUD | ✅ |
| Role & Permission (RBAC) | ✅ |
| API Key management | ✅ |
| Product / Plan / Subscription / Billing | ✅ |

---

## 3. New Prisma Schema (Additions)

```prisma
// ─── WORKSPACE & TEAM ───
model Workspace {
    id          String  @id @default(uuid()) @db.Uuid
    name        String  @db.VarChar(255)
    slug        String  @unique @db.VarChar(255)
    description String? @db.Text
    ownerID     String  @db.Uuid
    image       String? @db.Text
    isPersonal  Boolean @default(false)
    isDeleted   Boolean @default(false)
    createdAt   DateTime @default(now()) @db.Timestamptz(6)
    updatedAt   DateTime @updatedAt @db.Timestamptz(6)

    owner   User @relation("WorkspaceOwner", fields: [ownerID], references: [id])
    members WorkspaceMember[]
    projects Project[]

    @@index([ownerID])
    @@index([slug])
    @@index([isDeleted])
    @@index([createdAt])
}

enum WorkspaceRole {
    Owner
    Admin
    Editor
    Viewer
}

model WorkspaceMember {
    id          String        @id @default(uuid()) @db.Uuid
    workspaceID String        @db.Uuid
    userID      String        @db.Uuid
    role        WorkspaceRole @default(Editor)
    invitedBy   String?       @db.Uuid
    joinedAt    DateTime      @default(now()) @db.Timestamptz(6)
    updatedAt   DateTime      @updatedAt @db.Timestamptz(6)

    workspace Workspace @relation(fields: [workspaceID], references: [id], onDelete: Cascade)
    user      User      @relation(fields: [userID], references: [id], onDelete: Cascade)

    @@unique([workspaceID, userID])
    @@index([userID])
    @@index([workspaceID])
}

// ─── PROJECT ───
model Project {
    id          String  @id @default(uuid()) @db.Uuid
    workspaceID String  @db.Uuid
    name        String  @db.VarChar(255)
    slug        String  @db.VarChar(255)
    description String? @db.Text
    isPublic    Boolean @default(false)
    isDeleted   Boolean @default(false)
    createdBy   String  @db.Uuid
    createdAt   DateTime @default(now()) @db.Timestamptz(6)
    updatedAt   DateTime @updatedAt @db.Timestamptz(6)

    workspace Workspace @relation(fields: [workspaceID], references: [id], onDelete: Cascade)
    creator   User      @relation("ProjectCreator", fields: [createdBy], references: [id])
    diagrams  Diagram[]

    @@unique([workspaceID, slug])
    @@index([workspaceID])
    @@index([createdBy])
    @@index([isDeleted])
    @@index([createdAt])
}

// ─── DIAGRAM (the canvas) ───
enum DatabaseType {
    PostgreSQL
    MySQL
    SQLServer
    SQLite
    Oracle
    MongoDB
}

model Diagram {
    id          String       @id @default(uuid()) @db.Uuid
    projectID   String       @db.Uuid
    name        String       @db.VarChar(255)
    description String?      @db.Text
    dbType      DatabaseType @default(PostgreSQL)
    dbmlCode    String?      @db.Text        // DBML source code
    canvasData  Json?        @db.JsonB        // Node positions, zoom, pan state
    themeData   Json?        @db.JsonB        // Colors, fonts, styles per-diagram
    thumbnail   String?      @db.Text         // Auto-generated preview image URL
    isDeleted   Boolean      @default(false)
    createdBy   String       @db.Uuid
    createdAt   DateTime     @default(now()) @db.Timestamptz(6)
    updatedAt   DateTime     @updatedAt @db.Timestamptz(6)

    project       Project        @relation(fields: [projectID], references: [id], onDelete: Cascade)
    creator       User           @relation("DiagramCreator", fields: [createdBy], references: [id])
    tables        Table[]
    notes         DiagramNote[]
    snapshots     DiagramSnapshot[]
    shares        DiagramShare[]

    @@index([projectID])
    @@index([createdBy])
    @@index([isDeleted])
    @@index([createdAt])
}

// ─── TABLE (entity in the diagram) ───
model Table {
    id          String  @id @default(uuid()) @db.Uuid
    diagramID   String  @db.Uuid
    name        String  @db.VarChar(255)
    alias       String? @db.VarChar(255)
    comment     String? @db.Text
    color       String? @db.VarChar(7)   // Header color hex
    positionX   Float   @default(0)
    positionY   Float   @default(0)
    width       Float?
    isCollapsed Boolean @default(false)
    createdAt   DateTime @default(now()) @db.Timestamptz(6)
    updatedAt   DateTime @updatedAt @db.Timestamptz(6)

    diagram  Diagram  @relation(fields: [diagramID], references: [id], onDelete: Cascade)
    columns  Column[]
    indexes  TableIndex[]

    // Relations where this table is referenced
    relationsFrom Relation[] @relation("RelationFrom")
    relationsTo   Relation[] @relation("RelationTo")

    @@unique([diagramID, name])
    @@index([diagramID])
}

// ─── COLUMN (field in a table) ───
model Column {
    id           String  @id @default(uuid()) @db.Uuid
    tableID      String  @db.Uuid
    name         String  @db.VarChar(255)
    type         String  @db.VarChar(100)  // e.g. "varchar(255)", "int", "uuid"
    isPrimaryKey Boolean @default(false)
    isForeignKey Boolean @default(false)
    isNullable   Boolean @default(true)
    isUnique     Boolean @default(false)
    defaultValue String? @db.VarChar(500)
    comment      String? @db.Text
    order        Int     @default(0)       // Display order
    createdAt    DateTime @default(now()) @db.Timestamptz(6)
    updatedAt    DateTime @updatedAt @db.Timestamptz(6)

    table Table @relation(fields: [tableID], references: [id], onDelete: Cascade)

    relationsFrom Relation[] @relation("ColumnFrom")
    relationsTo   Relation[] @relation("ColumnTo")

    @@unique([tableID, name])
    @@index([tableID])
}

// ─── RELATION (FK relationship between columns) ───
enum RelationType {
    OneToOne      // 1 - 1
    OneToMany     // 1 - *
    ManyToOne     // * - 1
    ManyToMany    // * - *
}

model Relation {
    id             String       @id @default(uuid()) @db.Uuid
    diagramID      String       @db.Uuid  // Denormalized for fast queries
    fromTableID    String       @db.Uuid
    fromColumnID   String       @db.Uuid
    toTableID      String       @db.Uuid
    toColumnID     String       @db.Uuid
    type           RelationType @default(ManyToOne)
    label          String?      @db.VarChar(255)
    lineStyle      String?      @db.VarChar(50)  // solid, dashed, dotted
    color          String?      @db.VarChar(7)
    createdAt      DateTime     @default(now()) @db.Timestamptz(6)
    updatedAt      DateTime     @updatedAt @db.Timestamptz(6)

    fromTable  Table  @relation("RelationFrom", fields: [fromTableID], references: [id], onDelete: Cascade)
    fromColumn Column @relation("ColumnFrom", fields: [fromColumnID], references: [id], onDelete: Cascade)
    toTable    Table  @relation("RelationTo", fields: [toTableID], references: [id], onDelete: Cascade)
    toColumn   Column @relation("ColumnTo", fields: [toColumnID], references: [id], onDelete: Cascade)

    @@index([diagramID])
    @@index([fromTableID])
    @@index([toTableID])
}

// ─── TABLE INDEX ───
model TableIndex {
    id        String   @id @default(uuid()) @db.Uuid
    tableID   String   @db.Uuid
    name      String   @db.VarChar(255)
    columns   String[] // Column names
    isUnique  Boolean  @default(false)
    createdAt DateTime @default(now()) @db.Timestamptz(6)

    table Table @relation(fields: [tableID], references: [id], onDelete: Cascade)

    @@index([tableID])
}

// ─── DIAGRAM NOTE (sticky notes on canvas) ───
model DiagramNote {
    id        String  @id @default(uuid()) @db.Uuid
    diagramID String  @db.Uuid
    content   String  @db.Text
    color     String? @db.VarChar(7)
    positionX Float   @default(0)
    positionY Float   @default(0)
    width     Float?
    height    Float?
    createdAt DateTime @default(now()) @db.Timestamptz(6)
    updatedAt DateTime @updatedAt @db.Timestamptz(6)

    diagram Diagram @relation(fields: [diagramID], references: [id], onDelete: Cascade)

    @@index([diagramID])
}

// ─── DIAGRAM SNAPSHOT (version history) ───
model DiagramSnapshot {
    id          String   @id @default(uuid()) @db.Uuid
    diagramID   String   @db.Uuid
    name        String?  @db.VarChar(255)
    dbmlCode    String?  @db.Text
    canvasData  Json?    @db.JsonB
    snapshotData Json    @db.JsonB   // Full serialized state
    createdBy   String   @db.Uuid
    createdAt   DateTime @default(now()) @db.Timestamptz(6)

    diagram Diagram @relation(fields: [diagramID], references: [id], onDelete: Cascade)

    @@index([diagramID])
    @@index([createdAt])
}

// ─── DIAGRAM SHARE (public/private sharing) ───
enum ShareAccess {
    View
    Edit
    Comment
}

model DiagramShare {
    id          String      @id @default(uuid()) @db.Uuid
    diagramID   String      @db.Uuid
    shareToken  String      @unique @db.VarChar(64)
    access      ShareAccess @default(View)
    password    String?     @db.VarChar(255)
    expiresAt   DateTime?   @db.Timestamptz(6)
    isActive    Boolean     @default(true)
    createdBy   String      @db.Uuid
    createdAt   DateTime    @default(now()) @db.Timestamptz(6)

    diagram Diagram @relation(fields: [diagramID], references: [id], onDelete: Cascade)

    @@index([diagramID])
    @@index([shareToken])
}

// ─── TEMPLATE ───
model Template {
    id          String  @id @default(uuid()) @db.Uuid
    name        String  @db.VarChar(255)
    description String? @db.Text
    category    String  @db.VarChar(100)
    thumbnail   String? @db.Text
    dbmlCode    String? @db.Text
    canvasData  Json?   @db.JsonB
    schemaData  Json    @db.JsonB   // tables + columns + relations
    isSystem    Boolean @default(false)
    isPublic    Boolean @default(true)
    createdBy   String? @db.Uuid
    createdAt   DateTime @default(now()) @db.Timestamptz(6)
    updatedAt   DateTime @updatedAt @db.Timestamptz(6)

    @@index([category])
    @@index([isPublic])
    @@index([createdAt])
}

// ─── EXPORT LOG (analytics) ───
enum ExportFormat {
    SQL_PostgreSQL
    SQL_MySQL
    SQL_SQLServer
    SQL_SQLite
    PNG
    SVG
    PDF
    DBML
    JSON
}

model ExportLog {
    id        String       @id @default(uuid()) @db.Uuid
    diagramID String       @db.Uuid
    userID    String       @db.Uuid
    format    ExportFormat
    createdAt DateTime     @default(now()) @db.Timestamptz(6)

    @@index([diagramID])
    @@index([userID])
    @@index([createdAt])
}

// ─── ACTIVITY LOG ───
model ActivityLog {
    id          String   @id @default(uuid()) @db.Uuid
    workspaceID String?  @db.Uuid
    diagramID   String?  @db.Uuid
    userID      String   @db.Uuid
    action      String   @db.VarChar(100)
    entityType  String   @db.VarChar(50)
    entityID    String?  @db.Uuid
    metadata    Json?    @db.JsonB
    createdAt   DateTime @default(now()) @db.Timestamptz(6)

    @@index([workspaceID])
    @@index([diagramID])
    @@index([userID])
    @@index([createdAt])
}
```

> [!NOTE]
> The User model needs new relations added: `ownedWorkspaces`, `workspaceMembers`, `createdProjects`, `createdDiagrams`.

---

## 4. Backend Modules Breakdown

### Phase 1 — Core Diagram Engine (MVP)

| # | Module | Files | Key Endpoints |
|---|--------|-------|---------------|
| 1 | **workspace** | interface, constant, validation, service, controller, route | CRUD, list my workspaces, personal workspace auto-create |
| 2 | **workspace-member** | interface, validation, service, controller, route | Invite, remove, update role, list members |
| 3 | **project** | interface, constant, validation, service, controller, route | CRUD within workspace, list with pagination |
| 4 | **diagram** | interface, constant, validation, service, controller, route | CRUD, duplicate, list within project |
| 5 | **table** | interface, validation, service, controller, route | CRUD within diagram, reorder, bulk-create |
| 6 | **column** | interface, validation, service, controller, route | CRUD within table, reorder, bulk-create |
| 7 | **relation** | interface, validation, service, controller, route | CRUD within diagram, validate FK references |
| 8 | **table-index** | interface, validation, service, controller, route | CRUD within table |

### Phase 2 — Import/Export & Code Sync

| # | Module | Key Endpoints |
|---|--------|---------------|
| 9 | **dbml-parser** | `POST /parse` (DBML→structured data), `POST /generate` (structured→DBML) |
| 10 | **sql-import** | `POST /import` (SQL DDL→tables+columns+relations) |
| 11 | **sql-export** | `POST /export` (diagram→SQL for PostgreSQL/MySQL/SQLite/SQLServer) |
| 12 | **export** | `POST /export/png`, `/svg`, `/pdf`, `/json` — server-side rendering |

### Phase 3 — Collaboration & Sharing

| # | Module | Key Endpoints |
|---|--------|---------------|
| 13 | **diagram-share** | Create share link, revoke, password-protect, set expiry |
| 14 | **diagram-snapshot** | Create snapshot, list versions, restore, compare |
| 15 | **diagram-note** | CRUD sticky notes on canvas |
| 16 | **activity-log** | Log actions, query activity feed per workspace/diagram |

### Phase 4 — Templates & Premium

| # | Module | Key Endpoints |
|---|--------|---------------|
| 17 | **template** | CRUD system templates, user templates, clone-to-diagram |
| 18 | **export-log** | Track exports for analytics & rate limiting |

### Phase 5 — Real-Time (Future / WebSocket)

| Feature | Technology |
|---------|-----------|
| Live cursor tracking | WebSocket (Socket.io) |
| Real-time co-editing | WebSocket + OT/CRDT |
| Presence indicators | WebSocket heartbeat |
| Live comments | WebSocket events |

---

## 5. Permissions Plan

```typescript
const PERMISSION = {
    // ... existing permissions ...

    WORKSPACE: {
        CREATE: 'workspace:create',
        READ: { ALL: 'workspace:read:all', MY: 'workspace:read:my', BY_ID: 'workspace:read:id' },
        UPDATE: 'workspace:update',
        DELETE: 'workspace:delete',
        MEMBER: {
            INVITE: 'workspace:member:invite',
            REMOVE: 'workspace:member:remove',
            UPDATE_ROLE: 'workspace:member:update-role',
            READ: 'workspace:member:read',
        },
    },

    PROJECT: {
        CREATE: 'project:create',
        READ: { ALL: 'project:read:all', BY_ID: 'project:read:id' },
        UPDATE: 'project:update',
        DELETE: 'project:delete',
    },

    DIAGRAM: {
        CREATE: 'diagram:create',
        READ: { ALL: 'diagram:read:all', BY_ID: 'diagram:read:id' },
        UPDATE: 'diagram:update',
        DELETE: 'diagram:delete',
        SHARE: { CREATE: 'diagram:share:create', REVOKE: 'diagram:share:revoke' },
        SNAPSHOT: { CREATE: 'diagram:snapshot:create', RESTORE: 'diagram:snapshot:restore', READ: 'diagram:snapshot:read' },
        EXPORT: 'diagram:export',
        IMPORT: 'diagram:import',
    },

    TABLE: {
        CREATE: 'table:create',
        READ: 'table:read',
        UPDATE: 'table:update',
        DELETE: 'table:delete',
    },

    TEMPLATE: {
        CREATE: 'template:create',
        READ: 'template:read',
        UPDATE: 'template:update',
        DELETE: 'template:delete',
    },
} as const;
```

---

## 6. Key API Contracts

### 6.1 Diagram Full Load (Single API call for canvas render)

```
GET /api/v1/diagrams/:id/full
```

Returns the diagram with ALL nested data in one response:

```json
{
    "diagram": {
        "id": "uuid",
        "name": "E-Commerce DB",
        "dbType": "PostgreSQL",
        "dbmlCode": "Table users { ... }",
        "canvasData": { "zoom": 1, "panX": 0, "panY": 0 },
        "themeData": { "tableHeaderBg": "#6C5CE7", "fontFamily": "Inter" },
        "tables": [
            {
                "id": "uuid",
                "name": "users",
                "color": "#6C5CE7",
                "positionX": 100,
                "positionY": 200,
                "columns": [
                    { "id": "uuid", "name": "id", "type": "uuid", "isPrimaryKey": true, "order": 0 },
                    { "id": "uuid", "name": "email", "type": "varchar(255)", "isUnique": true, "order": 1 }
                ],
                "indexes": [
                    { "id": "uuid", "name": "idx_email", "columns": ["email"], "isUnique": true }
                ]
            }
        ],
        "relations": [
            {
                "id": "uuid",
                "fromTable": "orders",
                "fromColumn": "user_id",
                "toTable": "users",
                "toColumn": "id",
                "type": "ManyToOne"
            }
        ],
        "notes": [
            { "id": "uuid", "content": "TODO: Add indexes", "positionX": 500, "positionY": 100 }
        ]
    }
}
```

### 6.2 Bulk Sync (Save entire diagram state)

```
PUT /api/v1/diagrams/:id/sync
```

Accepts the full diagram state and performs a transactional upsert — creating, updating, and deleting tables/columns/relations as needed. This is the primary save mechanism.

### 6.3 DBML Parse

```
POST /api/v1/diagrams/:id/parse-dbml
Body: { "dbmlCode": "Table users { id int [pk] ... }" }
Response: { tables: [...], relations: [...] }
```

### 6.4 SQL Import

```
POST /api/v1/diagrams/:id/import-sql
Body: { "sql": "CREATE TABLE users (...)", "dbType": "PostgreSQL" }
Response: { tables: [...], relations: [...] }
```

---

## 7. SaaS Tier Limits (Backend Enforcement)

| Feature | Free | Pro ($9/mo) | Team ($19/mo) | Enterprise |
|---------|------|-------------|---------------|------------|
| Workspaces | 1 (personal) | 3 | 10 | Unlimited |
| Diagrams | 5 | 50 | Unlimited | Unlimited |
| Tables per diagram | 15 | 100 | Unlimited | Unlimited |
| Snapshots per diagram | 3 | 20 | 50 | Unlimited |
| Collaborators | — | 1 | 10 | Unlimited |
| SQL Export | ❌ | ✅ | ✅ | ✅ |
| PDF/SVG Export | ❌ | ✅ | ✅ | ✅ |
| Custom themes | ❌ | ✅ | ✅ | ✅ |
| Templates | 3 basic | All | All + custom | All + custom |
| Share links | View only | View + Edit | All | All + SSO |
| Real-time collab | ❌ | ❌ | ✅ | ✅ |

> [!IMPORTANT]
> Enforce these limits in backend services via a `PlanLimiter` middleware/utility that checks the user's active subscription plan before allowing resource creation.

---

## 8. Phased Implementation Roadmap

### Phase 1 — MVP Core (Weeks 1-4)
```
Week 1: workspace + workspace-member modules
Week 2: project module + diagram CRUD
Week 3: table + column + relation + table-index modules
Week 4: diagram full-load endpoint + bulk sync + plan limiter
```

### Phase 2 — Code & Import/Export (Weeks 5-6)
```
Week 5: DBML parser (integrate @dbml/core npm), SQL import parser
Week 6: SQL export (multi-dialect), PNG/SVG/PDF export
```

### Phase 3 — Collaboration (Weeks 7-8)
```
Week 7: diagram-share (token links, password, expiry) + diagram-snapshot
Week 8: diagram-note + activity-log + workspace activity feed
```

### Phase 4 — Templates & Polish (Weeks 9-10)
```
Week 9: template system (system + user templates, clone)
Week 10: export-log analytics, rate limiting per plan, edge cases
```

### Phase 5 — Real-Time (Weeks 11-14)
```
Week 11-12: Socket.io integration, presence, live cursors
Week 13-14: Real-time co-editing with conflict resolution
```

---

## 9. Frontend-Ready Backend Features

These backend decisions specifically support the Lucidchart-quality UI you want:

| Frontend Feature | Backend Support |
|-----------------|----------------|
| **Animated relation paths on hover** | `Relation` model stores `lineStyle`, `color` — frontend reads these |
| **Customizable table header colors** | `Table.color` field per table |
| **Diagram themes** | `Diagram.themeData` (JsonB) stores fonts, colors, bg |
| **Canvas state persistence** | `Diagram.canvasData` stores zoom, pan, selection |
| **Table collapse/expand** | `Table.isCollapsed` boolean |
| **Drag-drop positioning** | `Table.positionX/Y`, `DiagramNote.positionX/Y` |
| **Sticky notes** | `DiagramNote` model with position + color |
| **Version history slider** | `DiagramSnapshot` with full state serialization |
| **Share with password** | `DiagramShare.password` (hashed) |
| **Thumbnail previews** | `Diagram.thumbnail` — generated server-side or client-uploaded |
| **Column ordering** | `Column.order` integer for drag-reorder |

---

## 10. Key NPM Packages to Add

| Package | Purpose |
|---------|---------|
| `@dbml/core` | Parse/generate DBML markup |
| `socket.io` | Real-time WebSocket server |
| `nanoid` | Generate share tokens |
| `node-sql-parser` | Parse SQL DDL for import |
| `puppeteer` or `sharp` | Server-side diagram rendering (PNG/PDF) |

---

## 11. New Module File Structure

```
src/modules/
├── auth/                    ✅ exists
├── user/                    ✅ exists
├── role-permission/         ✅ exists
├── api-key/                 ✅ exists
├── product/                 ✅ exists
├── plan/                    ✅ exists
├── subscription/            ✅ exists
├── billing/                 ✅ exists
│
├── workspace/               🆕 Phase 1
│   ├── workspace.interface.ts
│   ├── workspace.constant.ts
│   ├── workspace.validation.ts
│   ├── workspace.service.ts
│   ├── workspace.controller.ts
│   └── workspace.route.ts
│
├── workspace-member/        🆕 Phase 1
├── project/                 🆕 Phase 1
├── diagram/                 🆕 Phase 1
├── table/                   🆕 Phase 1
├── column/                  🆕 Phase 1
├── relation/                🆕 Phase 1
├── table-index/             🆕 Phase 1
│
├── dbml-parser/             🆕 Phase 2
├── sql-import/              🆕 Phase 2
├── sql-export/              🆕 Phase 2
├── export/                  🆕 Phase 2
│
├── diagram-share/           🆕 Phase 3
├── diagram-snapshot/        🆕 Phase 3
├── diagram-note/            🆕 Phase 3
├── activity-log/            🆕 Phase 3
│
├── template/                🆕 Phase 4
└── export-log/              🆕 Phase 4
```

---

## 12. Middleware Additions

| Middleware | Purpose |
|-----------|---------|
| `PlanLimiter` | Checks user's subscription plan limits before resource creation |
| `WorkspaceGuard` | Verifies user is a member of the workspace with sufficient role |
| `DiagramAccess` | Verifies user can access diagram (via workspace membership or share link) |
| `ShareTokenAuth` | Authenticates requests via share token (for public diagram access) |

---

## 13. Critical Design Decisions

1. **Workspace-scoped data**: All projects/diagrams live under a workspace. Users get a personal workspace on signup.
2. **Bulk sync over granular CRUD**: The primary save method is a full diagram sync (`PUT /diagrams/:id/sync`) using a Prisma transaction. This simplifies undo/redo on the frontend.
3. **DBML as source of truth option**: Users can toggle between visual-first and code-first. The backend stores both `dbmlCode` and structured data; a sync service keeps them in parity.
4. **Snapshots for version history**: Not git-based — simple serialized JSON snapshots with timestamps.
5. **Share tokens**: Cryptographically random 64-char hex strings, not UUIDs, to prevent guessing.

---

## 14. What to Build First

Start with **Phase 1** in this exact order:

1. `workspace` module (personal workspace auto-created on user signup)
2. `workspace-member` module
3. `project` module
4. `diagram` module (CRUD + full-load endpoint)
5. `table` + `column` + `relation` + `table-index` modules
6. `diagram/sync` endpoint (bulk save)
7. `PlanLimiter` middleware
8. Update `permissions.ts` and re-seed

> [!TIP]
> Want me to start building Phase 1? I'll begin with the `workspace` module including the schema update, then chain through each module in order.
