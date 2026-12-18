Purpose: Define product personas and role goals for Bechedaw.com.

# Roles and personas

## Personas

| Persona | Role | Goal | Pain points | Key permissions (source) |
|---|---|---|---|---|
| Asha (Buyer) | User (`role=user`, buyer-capable) | Find a good pre-owned item and buy safely | Fake listings, unclear order status, payment confusion | [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md) |
| Rafi (New seller) | User applying to sell | Get approved and list items quickly | Unclear application status, document upload confusion | [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md) |
| Mina (Approved seller) | Seller (`role=seller`, `sellerStatus=approved`) | Sell items, manage orders, track revenue | Stale reservations, refund disputes, order tracking | [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md) |
| Nabil (Admin) | Admin | Keep marketplace safe and operational | Fraud/spam, stuck refunds, moderation backlog | [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md) |

## Role notes (link-only)
- Role/status enums and meanings: [../domain/glossary.md](../domain/glossary.md), [../domain/state-machines.md](../domain/state-machines.md).
- Pending seller is not listing-capable; pending and rejected sellers keep full buyer capability (Q-84).
- Admin accounts are protected (Q-48).

## Related docs

- [overview.md](overview.md)
- [user-journeys.md](user-journeys.md)
- [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md)
