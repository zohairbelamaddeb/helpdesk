# Local demo accounts

From the `backend` directory, run this only against a local or testing database:

```bash
php artisan db:seed --class=DemoWorkspaceSeeder
```

The seeder is safe to run again and refuses to run outside `local` or `testing`.
It creates `atlas-demo` with a Super Admin, Company Admin, two Support Agents,
one Client, departments, SLA rules, knowledge base articles, sample complaints,
messages and feedback. It also creates `agent-only-demo` with one Support Agent
and one Client, and no Company Admin, to exercise temporary admin access.

| Role | Organization code | Email | Password |
| --- | --- | --- | --- |
| Super Admin | leave blank / Super Admin login | `superadmin@atlas-demo.test` | `SuperAdminDemo2026!` |
| Company Admin | `atlas-demo` | `admin@atlas-demo.test` | `AdminDemo2026!` |
| Support Agent | `atlas-demo` | `sara@atlas-demo.test` | `AgentDemo2026!` |
| Support Agent | `atlas-demo` | `youssef@atlas-demo.test` | `AgentDemo2026!` |
| Client | `atlas-demo` | `lina@atlas-demo.test` | `ClientDemo2026!` |
| Acting Admin Agent | `agent-only-demo` | `agent@agent-only-demo.test` | `AgentDemo2026!` |
| Client | `agent-only-demo` | `client@agent-only-demo.test` | `ClientDemo2026!` |

To create another Support Agent through the app, sign in as the Company Admin,
open **Agents & Utilisateurs**, choose **Inviter**, enter the agent's email and
optionally choose a department. The invitee follows the emailed link, sets a
password, then signs in from `/login` with the same organization code and their
own email/password. The role determines whether they land in the Agent or Admin
workspace.
