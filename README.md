# Inventory Tracker

A fast, minimal inventory management web app built with **Next.js 15 (App Router)**, **TypeScript**, **Prisma**, and **SQLite**.

## Features

- ➕ **Add products** — Name (required), SKU (optional), Quantity
- 📋 **View inventory** — Searchable table with colour-coded stock levels
- ✏️ **Edit quantity** — Modal with ± controls or direct input
- 🗑️ **Delete products** — Confirmation dialog before removal
- 🔍 **Search** — Filter by name or SKU (debounced, live)
- 💾 **Local persistence** — SQLite via Prisma, data survives restarts

---

## 🖥️ Local Development

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9

### 1. Install dependencies
```bash
npm install
```

### 2. Run the database migration
```bash
npm run db:migrate
```
> When prompted for a migration name, press Enter (defaults to `init`).

### 3. (Optional) Seed sample data
```bash
npm run db:seed
```

### 4. Start the dev server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## 🐳 Docker

### Prerequisites
- **Docker Desktop** (with Docker Engine running)

### Step 1 — Generate DB migrations locally (one-time)
The Dockerfile uses `prisma migrate deploy` inside the container, which requires migration files to exist first. Generate them locally:

```bash
npm install
npm run db:migrate
```

This creates `prisma/migrations/` — commit these files before building the image.

### Step 2 — Build the Docker image

```bash
docker build -t inventory-tracker:latest .
```

Expected output (multi-stage build, ~3-5 min on first run):
```
[+] Building ...
 => [deps]    npm ci
 => [builder] prisma generate + next build
 => [runner]  copying standalone output
 => exporting to image
Successfully built ...
```

### Step 3 — Run with Docker Compose (recommended)

```bash
docker-compose up -d
```

Open [http://localhost:3000](http://localhost:3000)

### Useful Docker commands

| Command | Description |
|---|---|
| `docker-compose up -d` | Start container in background |
| `docker-compose down` | Stop and remove container |
| `docker-compose restart` | Restart container |
| `docker logs inventory-tracker` | View app logs |
| `docker logs -f inventory-tracker` | Stream logs live |
| `docker exec -it inventory-tracker sh` | Shell into container |
| `docker-compose down -v` | Stop + **delete volume** (wipes DB!) |

### Step 4 — Verify operations

```bash
# Check container is healthy
docker ps

# Check logs (should show "Migrations complete" + "Starting Next.js server")
docker logs inventory-tracker

# Test the API responds
curl http://localhost:3000/api/products
```

Then in the browser at `http://localhost:3000`:
1. ✅ Add a product (Name, SKU, Quantity)
2. ✅ Search by name or SKU
3. ✅ Edit quantity via the ✏️ button
4. ✅ Delete via the 🗑️ button (with confirmation)
5. ✅ Restart container and confirm data persists:
   ```bash
   docker-compose restart
   ```

### Run standalone (without Compose)

```bash
docker run -d \
  --name inventory-tracker \
  -p 3000:3000 \
  -e DATABASE_URL="file:/app/data/inventory.db" \
  -v inventory_data:/app/data \
  inventory-tracker:latest
```

---

## ☸️ Kubernetes

### Prerequisites
- A running cluster (minikube, kind, k3s, AKS, EKS, GKE, etc.)
- `kubectl` configured
- The Docker image pushed to a registry your cluster can pull from

### Step 1 — Push the image to a registry

```bash
# Example: Docker Hub
docker tag inventory-tracker:latest your-dockerhub-user/inventory-tracker:1.0.0
docker push your-dockerhub-user/inventory-tracker:1.0.0
```

Then update `k8s/deployment.yaml` line:
```yaml
image: your-dockerhub-user/inventory-tracker:1.0.0
```

### Step 2 — Apply all manifests (using Kustomize)

```bash
kubectl apply -k k8s/
```

This creates:
- `inventory` namespace
- ConfigMap with environment variables
- 1Gi PersistentVolumeClaim for SQLite data
- Deployment (single replica, `Recreate` strategy)
- NodePort Service on port `30080`

### Step 3 — Verify the deployment

```bash
# Watch pods come up
kubectl get pods -n inventory -w

# Check logs (migrations should run, then server starts)
kubectl logs -n inventory deployment/inventory-tracker

# Get the node IP for access
kubectl get nodes -o wide

# Get service details
kubectl get svc -n inventory
```

Access the app at: `http://<NODE-IP>:30080`

For minikube:
```bash
minikube service inventory-tracker -n inventory
```

### Step 4 — Dry run validation (no cluster needed)

```bash
kubectl apply -k k8s/ --dry-run=client
```

### Kubernetes operations

| Command | Description |
|---|---|
| `kubectl apply -k k8s/` | Deploy / update all resources |
| `kubectl delete -k k8s/` | Remove all resources (keeps PVC) |
| `kubectl rollout restart deployment/inventory-tracker -n inventory` | Restart pod |
| `kubectl scale deployment inventory-tracker --replicas=1 -n inventory` | Scale |
| `kubectl exec -it -n inventory deploy/inventory-tracker -- sh` | Shell into pod |

> ⚠️ **SQLite is single-writer** — keep `replicas: 1`. To scale horizontally, migrate to PostgreSQL.

---

## Database Commands

| Command | Description |
|---|---|
| `npm run db:generate` | Re-generate Prisma client after schema changes |
| `npm run db:migrate` | Run dev migrations (creates/updates local SQLite) |
| `npm run db:seed` | Seed 5 sample products |
| `npm run db:studio` | Open Prisma Studio (visual DB browser) at `localhost:5555` |

### Inspect the database

```bash
# Prisma Studio (GUI)
npm run db:studio

# SQLite CLI
sqlite3 prisma/dev.db ".tables"
sqlite3 prisma/dev.db "SELECT * FROM Product;"
```

---

## Project Structure

```
├── Dockerfile                       ← Multi-stage: deps → builder → runner
├── .dockerignore
├── docker-compose.yml               ← Local Docker testing
├── scripts/
│   └── entrypoint.sh                ← Container startup: migrate → serve
│
├── k8s/
│   ├── namespace.yaml               ← inventory namespace
│   ├── configmap.yaml               ← Env vars (DATABASE_URL etc.)
│   ├── pvc.yaml                     ← 1Gi PVC for SQLite
│   ├── deployment.yaml              ← Single-replica, Recreate strategy
│   ├── service.yaml                 ← NodePort :30080
│   └── kustomization.yaml           ← kubectl apply -k entry point
│
├── app/
│   ├── api/products/route.ts        ← GET + POST
│   ├── api/products/[id]/route.ts   ← PATCH + DELETE
│   ├── globals.css                  ← Design system + all styles
│   ├── layout.tsx                   ← Root layout
│   └── page.tsx                     ← Main page
│
├── components/
│   ├── AddProductForm.tsx
│   ├── InventoryTable.tsx
│   ├── EditModal.tsx
│   ├── DeleteConfirmModal.tsx
│   └── Toast.tsx
│
├── hooks/useToast.ts
├── lib/prisma.ts                    ← Singleton Prisma client
│
└── prisma/
    ├── schema.prisma                ← Product model
    ├── migrations/                  ← Auto-generated migration files
    ├── seed.ts                      ← 5 sample products
    └── dev.db                       ← Local SQLite (not in Docker image)
```

---

## Data Model

```prisma
model Product {
  id        String   @id @default(uuid())
  name      String
  sku       String?
  quantity  Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## Validation Rules

- **Name** — required, non-empty
- **Quantity** — required, whole integer, minimum 0
- **SKU** — optional

---

## How Docker Persistence Works

```
Container
├── /app/               ← Next.js standalone server (read-only)
│   ├── server.js
│   ├── .next/
│   └── node_modules/   ← Prisma binaries included
│       └── .prisma/
│
└── /app/data/          ← Mounted from Docker volume
    └── inventory.db    ← SQLite database (persists across restarts)
```

On every container start, `entrypoint.sh`:
1. Ensures `/app/data/` exists
2. Runs `prisma migrate deploy` (idempotent — skips applied migrations)
3. Starts `node server.js`
