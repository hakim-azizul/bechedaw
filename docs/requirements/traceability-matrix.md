Purpose: Map every requirement ID to the document that defines it, its supporting docs, and an empty "Implemented in" column to be filled during the build.

# Traceability matrix

> "Implemented in" is intentionally empty until code exists. Fill it with `repo/path:file` or commit IDs during implementation; never remove a row.
> Requirement definitions: [functional-requirements.md](functional-requirements.md), [non-functional-requirements.md](non-functional-requirements.md).

## Functional requirements

| Requirement ID | Defined in | Supporting docs | Implemented in |
|---|---|---|---|
| FR-AUTH-01 | [functional-requirements.md](functional-requirements.md) | [state-machines.md](../domain/state-machines.md), [auth.md](../api/auth.md) |  |
| FR-AUTH-02 | [functional-requirements.md](functional-requirements.md) | [state-machines.md](../domain/state-machines.md), [auth.md](../api/auth.md) |  |
| FR-AUTH-03 | [functional-requirements.md](functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md), [auth.md](../api/auth.md) |  |
| FR-AUTH-04 | [functional-requirements.md](functional-requirements.md) | [auth.md](../api/auth.md), [users.md](../database/collections/users.md) |  |
| FR-AUTH-05 | [functional-requirements.md](functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md) |  |
| FR-AUTH-06 | [functional-requirements.md](functional-requirements.md) | [middleware.md](../api/middleware.md), [roles-and-permissions.md](../domain/roles-and-permissions.md) |  |
| FR-AUTH-07 | [functional-requirements.md](functional-requirements.md) | [security.md](../architecture/security.md), [middleware.md](../api/middleware.md) |  |
| FR-AUTH-08 | [functional-requirements.md](functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md), [users.md](../database/collections/users.md) |  |
| FR-AUTH-09 | [functional-requirements.md](functional-requirements.md) | [overview.md](../database/overview.md), [auth-architecture.md](../architecture/auth-architecture.md) |  |
| FR-AUTH-10 | [functional-requirements.md](functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md), [middleware.md](../api/middleware.md) |  |
| FR-AUTH-11 | [functional-requirements.md](functional-requirements.md) | [users.md](../api/users.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-SELLER-01 | [functional-requirements.md](functional-requirements.md) | [seller-applications.md](../api/seller-applications.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-SELLER-02 | [functional-requirements.md](functional-requirements.md) | [seller-applications.md](../api/seller-applications.md), [security.md](../architecture/security.md) |  |
| FR-SELLER-03 | [functional-requirements.md](functional-requirements.md) | [seller-applications.md](../api/seller-applications.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-SELLER-04 | [functional-requirements.md](functional-requirements.md) | [seller-applications.md](../api/seller-applications.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-SELLER-05 | [functional-requirements.md](functional-requirements.md) | [users.md](../api/users.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-SELLER-06 | [functional-requirements.md](functional-requirements.md) | [sitemap-and-pages.md](../product/sitemap-and-pages.md), [middleware.md](../api/middleware.md) |  |
| FR-SELLER-07 | [functional-requirements.md](functional-requirements.md) | [users.md](../api/users.md), [roles-and-permissions.md](../domain/roles-and-permissions.md) |  |
| FR-SELLER-08 | [functional-requirements.md](functional-requirements.md) | [seller-applications.md](../api/seller-applications.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-SELLER-09 | [functional-requirements.md](functional-requirements.md) | [data-integrity.md](../database/data-integrity.md), [backend-architecture.md](../architecture/backend-architecture.md) |  |
| FR-SELLER-10 | [functional-requirements.md](functional-requirements.md) | [seller-applications.md](../api/seller-applications.md), [uploads.md](../api/uploads.md) |  |
| FR-LIST-01 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [home-page-spec.md](../product/home-page-spec.md) |  |
| FR-LIST-02 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [collections/listings.md](../database/collections/listings.md) |  |
| FR-LIST-03 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-LIST-04 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [data-integrity.md](../database/data-integrity.md) |  |
| FR-LIST-05 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [page-layouts.md](../design/page-layouts.md) |  |
| FR-LIST-06 | [functional-requirements.md](functional-requirements.md) | [home-page-spec.md](../product/home-page-spec.md), [listings.md](../api/listings.md) |  |
| FR-LIST-07 | [functional-requirements.md](functional-requirements.md) | [categories.md](../api/categories.md), [collections/categories.md](../database/collections/categories.md) |  |
| FR-LIST-08 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-LIST-09 | [functional-requirements.md](functional-requirements.md) | [sitemap-and-pages.md](../product/sitemap-and-pages.md), [page-layouts.md](../design/page-layouts.md) |  |
| FR-LIST-10 | [functional-requirements.md](functional-requirements.md) | [wishlist.md](../api/wishlist.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-LIST-11 | [functional-requirements.md](functional-requirements.md) | [data-integrity.md](../database/data-integrity.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-LIST-12 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-SEARCH-01 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [indexes.md](../database/indexes.md) |  |
| FR-SEARCH-02 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [indexes.md](../database/indexes.md) |  |
| FR-SEARCH-03 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [indexes.md](../database/indexes.md) |  |
| FR-SEARCH-04 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [conventions.md](../api/conventions.md) |  |
| FR-SEARCH-05 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-SEARCH-06 | [functional-requirements.md](functional-requirements.md) | [listings.md](../api/listings.md), [security.md](../architecture/security.md) |  |
| FR-ORDER-01 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| FR-ORDER-02 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [data-integrity.md](../database/data-integrity.md) |  |
| FR-ORDER-03 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-ORDER-04 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [collections/orders.md](../database/collections/orders.md) |  |
| FR-ORDER-05 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-ORDER-06 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-ORDER-07 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-ORDER-08 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [payment-flow.md](../api/payment-flow.md) |  |
| FR-ORDER-09 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-ORDER-10 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-ORDER-11 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-ORDER-12 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [payment-flow.md](../api/payment-flow.md) |  |
| FR-ORDER-13 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-ORDER-14 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-ORDER-15 | [functional-requirements.md](functional-requirements.md) | [orders.md](../api/orders.md), [data-integrity.md](../database/data-integrity.md) |  |
| FR-PAY-01 | [functional-requirements.md](functional-requirements.md) | [payments.md](../api/payments.md), [payment-flow.md](../api/payment-flow.md) |  |
| FR-PAY-02 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [payments.md](../api/payments.md) |  |
| FR-PAY-03 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [security.md](../architecture/security.md) |  |
| FR-PAY-04 | [functional-requirements.md](functional-requirements.md) | [collections/payments.md](../database/collections/payments.md), [indexes.md](../database/indexes.md) |  |
| FR-PAY-05 | [functional-requirements.md](functional-requirements.md) | [business-rules.md](../domain/business-rules.md), [environment-variables.md](../architecture/environment-variables.md) |  |
| FR-PAY-06 | [functional-requirements.md](functional-requirements.md) | [payments.md](../api/payments.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-PAY-07 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-PAY-08 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [security.md](../architecture/security.md) |  |
| FR-PAY-09 | [functional-requirements.md](functional-requirements.md) | [collections/payments.md](../database/collections/payments.md), [indexes.md](../database/indexes.md) |  |
| FR-PAY-10 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [state-machines.md](../domain/state-machines.md) |  |
| FR-PAY-11 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [data-integrity.md](../database/data-integrity.md) |  |
| FR-PAY-12 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-PAY-13 | [functional-requirements.md](functional-requirements.md) | [state-machines.md](../domain/state-machines.md), [collections/orders.md](../database/collections/orders.md) |  |
| FR-PAY-14 | [functional-requirements.md](functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [data-integrity.md](../database/data-integrity.md) |  |
| FR-REVIEW-01 | [functional-requirements.md](functional-requirements.md) | [reviews.md](../api/reviews.md), [collections/reviews.md](../database/collections/reviews.md) |  |
| FR-REVIEW-02 | [functional-requirements.md](functional-requirements.md) | [reviews.md](../api/reviews.md), [indexes.md](../database/indexes.md) |  |
| FR-REVIEW-03 | [functional-requirements.md](functional-requirements.md) | [reviews.md](../api/reviews.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-REVIEW-04 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-REVIEW-05 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-REVIEW-06 | [functional-requirements.md](functional-requirements.md) | [home-page-spec.md](../product/home-page-spec.md), [aggregation-pipelines.md](../database/aggregation-pipelines.md) |  |
| FR-NOTIF-01 | [functional-requirements.md](functional-requirements.md) | [product/notifications.md](../product/notifications.md), [components.md](../design/components.md) |  |
| FR-NOTIF-02 | [functional-requirements.md](functional-requirements.md) | [notifications.md](../api/notifications.md), [product/notifications.md](../product/notifications.md) |  |
| FR-NOTIF-03 | [functional-requirements.md](functional-requirements.md) | [notifications.md](../api/notifications.md), [product/notifications.md](../product/notifications.md) |  |
| FR-NOTIF-04 | [functional-requirements.md](functional-requirements.md) | [notifications.md](../api/notifications.md), [product/notifications.md](../product/notifications.md) |  |
| FR-NOTIF-05 | [functional-requirements.md](functional-requirements.md) | [notifications.md](../api/notifications.md), [product/notifications.md](../product/notifications.md) |  |
| FR-NOTIF-06 | [functional-requirements.md](functional-requirements.md) | [product/notifications.md](../product/notifications.md), [dashboards-spec.md](../product/dashboards-spec.md) |  |
| FR-NOTIF-07 | [functional-requirements.md](functional-requirements.md) | [product/notifications.md](../product/notifications.md), [components.md](../design/components.md) |  |
| FR-NOTIF-08 | [functional-requirements.md](functional-requirements.md) | [product/notifications.md](../product/notifications.md), [notifications.md](../api/notifications.md) |  |
| FR-ADMIN-01 | [functional-requirements.md](functional-requirements.md) | [dashboard-layouts.md](../design/dashboard-layouts.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| FR-ADMIN-02 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [users.md](../api/users.md) |  |
| FR-ADMIN-03 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [seller-applications.md](../api/seller-applications.md) |  |
| FR-ADMIN-04 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [listings.md](../api/listings.md) |  |
| FR-ADMIN-05 | [functional-requirements.md](functional-requirements.md) | [categories.md](../api/categories.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-ADMIN-06 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [orders.md](../api/orders.md) |  |
| FR-ADMIN-07 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [payments.md](../api/payments.md) |  |
| FR-ADMIN-08 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [reviews.md](../api/reviews.md) |  |
| FR-ADMIN-09 | [functional-requirements.md](functional-requirements.md) | [analytics.md](../api/analytics.md), [aggregation-pipelines.md](../database/aggregation-pipelines.md) |  |
| FR-ADMIN-10 | [functional-requirements.md](functional-requirements.md) | [users.md](../api/users.md), [roles-and-permissions.md](../domain/roles-and-permissions.md) |  |
| FR-ADMIN-11 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [data-integrity.md](../database/data-integrity.md) |  |
| FR-ADMIN-12 | [functional-requirements.md](functional-requirements.md) | [admin.md](../api/admin.md), [payment-flow.md](../api/payment-flow.md) |  |
| FR-ADMIN-13 | [functional-requirements.md](functional-requirements.md) | [users.md](../api/users.md), [auth-architecture.md](../architecture/auth-architecture.md) |  |
| FR-AI-01 | [functional-requirements.md](functional-requirements.md) | [api/ai-assistant.md](../api/ai-assistant.md), [product/ai-assistant.md](../product/ai-assistant.md) |  |
| FR-AI-02 | [functional-requirements.md](functional-requirements.md) | [ai-architecture.md](../architecture/ai-architecture.md), [api/ai-assistant.md](../api/ai-assistant.md) |  |
| FR-AI-03 | [functional-requirements.md](functional-requirements.md) | [product/ai-assistant.md](../product/ai-assistant.md), [ai-architecture.md](../architecture/ai-architecture.md) |  |
| FR-AI-04 | [functional-requirements.md](functional-requirements.md) | [ai-architecture.md](../architecture/ai-architecture.md), [product/ai-assistant.md](../product/ai-assistant.md) |  |
| FR-AI-05 | [functional-requirements.md](functional-requirements.md) | [security.md](../architecture/security.md), [environment-variables.md](../architecture/environment-variables.md) |  |
| FR-AI-06 | [functional-requirements.md](functional-requirements.md) | [ux-states.md](../design/ux-states.md), [product/ai-assistant.md](../product/ai-assistant.md) |  |
| FR-AI-07 | [functional-requirements.md](functional-requirements.md) | [ai-architecture.md](../architecture/ai-architecture.md), [security.md](../architecture/security.md) |  |
| FR-ANALYTICS-01 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-02 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-03 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-04 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-05 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-06 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-07 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-08 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [analytics.md](../api/analytics.md) |  |
| FR-ANALYTICS-09 | [functional-requirements.md](functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md), [business-rules.md](../domain/business-rules.md) |  |
| FR-PAGE-01 | [functional-requirements.md](functional-requirements.md) | [components.md](../design/components.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| FR-PAGE-02 | [functional-requirements.md](functional-requirements.md) | [components.md](../design/components.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| FR-PAGE-03 | [functional-requirements.md](functional-requirements.md) | [home-page-spec.md](../product/home-page-spec.md), [page-layouts.md](../design/page-layouts.md) |  |
| FR-PAGE-04 | [functional-requirements.md](functional-requirements.md) | [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| FR-PAGE-05 | [functional-requirements.md](functional-requirements.md) | [sitemap-and-pages.md](../product/sitemap-and-pages.md), [ux-states.md](../design/ux-states.md) |  |
| FR-PAGE-06 | [functional-requirements.md](functional-requirements.md) | [dashboard-layouts.md](../design/dashboard-layouts.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |

## Non-functional requirements

| Requirement ID | Defined in | Supporting docs | Implemented in |
|---|---|---|---|
| NFR-SEC-01 | [non-functional-requirements.md](non-functional-requirements.md) | [security.md](../architecture/security.md), [business-rules.md](../domain/business-rules.md) |  |
| NFR-SEC-02 | [non-functional-requirements.md](non-functional-requirements.md) | [security.md](../architecture/security.md), [roles-and-permissions.md](../domain/roles-and-permissions.md) |  |
| NFR-SEC-03 | [non-functional-requirements.md](non-functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-04 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-05 | [non-functional-requirements.md](non-functional-requirements.md) | [indexes.md](../database/indexes.md), [reviews.md](../api/reviews.md) |  |
| NFR-SEC-06 | [non-functional-requirements.md](non-functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md), [middleware.md](../api/middleware.md) |  |
| NFR-SEC-07 | [non-functional-requirements.md](non-functional-requirements.md) | [security.md](../architecture/security.md), [components.md](../design/components.md) |  |
| NFR-SEC-08 | [non-functional-requirements.md](non-functional-requirements.md) | [security.md](../architecture/security.md), [environment-variables.md](../architecture/environment-variables.md) |  |
| NFR-SEC-09 | [non-functional-requirements.md](non-functional-requirements.md) | [deployment.md](../architecture/deployment.md), [api/conventions.md](../api/conventions.md) |  |
| NFR-SEC-10 | [non-functional-requirements.md](non-functional-requirements.md) | [middleware.md](../api/middleware.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-11 | [non-functional-requirements.md](non-functional-requirements.md) | [environment-variables.md](../architecture/environment-variables.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-12 | [non-functional-requirements.md](non-functional-requirements.md) | [ai-architecture.md](../architecture/ai-architecture.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-13 | [non-functional-requirements.md](non-functional-requirements.md) | [listings.md](../api/listings.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-14 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-15 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [data-integrity.md](../database/data-integrity.md) |  |
| NFR-SEC-16 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [state-machines.md](../domain/state-machines.md) |  |
| NFR-SEC-17 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [admin.md](../api/admin.md) |  |
| NFR-SEC-18 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [data-integrity.md](../database/data-integrity.md) |  |
| NFR-SEC-19 | [non-functional-requirements.md](non-functional-requirements.md) | [orders.md](../api/orders.md), [indexes.md](../database/indexes.md) |  |
| NFR-SEC-20 | [non-functional-requirements.md](non-functional-requirements.md) | [data-integrity.md](../database/data-integrity.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-21 | [non-functional-requirements.md](non-functional-requirements.md) | [middleware.md](../api/middleware.md), [deployment.md](../architecture/deployment.md) |  |
| NFR-SEC-22 | [non-functional-requirements.md](non-functional-requirements.md) | [middleware.md](../api/middleware.md), [security.md](../architecture/security.md) |  |
| NFR-SEC-23 | [non-functional-requirements.md](non-functional-requirements.md) | [auth-architecture.md](../architecture/auth-architecture.md), [frontend-architecture.md](../architecture/frontend-architecture.md) |  |
| NFR-SEC-24 | [non-functional-requirements.md](non-functional-requirements.md) | [frontend-architecture.md](../architecture/frontend-architecture.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| NFR-PERF-01 | [non-functional-requirements.md](non-functional-requirements.md) | [listings.md](../api/listings.md), [indexes.md](../database/indexes.md) |  |
| NFR-PERF-02 | [non-functional-requirements.md](non-functional-requirements.md) | [aggregation-pipelines.md](../database/aggregation-pipelines.md) |  |
| NFR-PERF-03 | [non-functional-requirements.md](non-functional-requirements.md) | [ux-states.md](../design/ux-states.md), [motion-and-interaction.md](../design/motion-and-interaction.md) |  |
| NFR-PERF-04 | [non-functional-requirements.md](non-functional-requirements.md) | [indexes.md](../database/indexes.md) |  |
| NFR-REL-01 | [non-functional-requirements.md](non-functional-requirements.md) | [deployment-requirements.md](deployment-requirements.md), [deployment.md](../architecture/deployment.md) |  |
| NFR-REL-02 | [non-functional-requirements.md](non-functional-requirements.md) | [frontend-architecture.md](../architecture/frontend-architecture.md), [deployment-requirements.md](deployment-requirements.md) |  |
| NFR-REL-03 | [non-functional-requirements.md](non-functional-requirements.md) | [seed-data.md](../database/seed-data.md), [testing-plan.md](../planning/testing-plan.md) |  |
| NFR-REL-04 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [deployment-requirements.md](deployment-requirements.md) |  |
| NFR-REL-05 | [non-functional-requirements.md](non-functional-requirements.md) | [ux-states.md](../design/ux-states.md), [sitemap-and-pages.md](../product/sitemap-and-pages.md) |  |
| NFR-REL-06 | [non-functional-requirements.md](non-functional-requirements.md) | [payment-flow.md](../api/payment-flow.md), [deployment-requirements.md](deployment-requirements.md) |  |
| NFR-UX-01 | [non-functional-requirements.md](non-functional-requirements.md) | [visual-identity.md](../design/visual-identity.md), [design-principles.md](../design/design-principles.md) |  |
| NFR-UX-02 | [non-functional-requirements.md](non-functional-requirements.md) | [design-tokens.md](../design/design-tokens.md), [components.md](../design/components.md) |  |
| NFR-UX-03 | [non-functional-requirements.md](non-functional-requirements.md) | [page-layouts.md](../design/page-layouts.md), [components.md](../design/components.md) |  |
| NFR-UX-04 | [non-functional-requirements.md](non-functional-requirements.md) | [motion-and-interaction.md](../design/motion-and-interaction.md) |  |
| NFR-UX-05 | [non-functional-requirements.md](non-functional-requirements.md) | [components.md](../design/components.md), [ux-states.md](../design/ux-states.md) |  |
| NFR-UX-06 | [non-functional-requirements.md](non-functional-requirements.md) | [ux-states.md](../design/ux-states.md), [dashboard-layouts.md](../design/dashboard-layouts.md) |  |
| NFR-COMPAT-01 | [non-functional-requirements.md](non-functional-requirements.md) | [responsive-and-accessibility.md](../design/responsive-and-accessibility.md) |  |
| NFR-COMPAT-02 | [non-functional-requirements.md](non-functional-requirements.md) | [components.md](../design/components.md), [visual-identity.md](../design/visual-identity.md) |  |
| NFR-OPS-01 | [non-functional-requirements.md](non-functional-requirements.md) | [commit-plan.md](../planning/commit-plan.md), [repositories-and-git.md](../architecture/repositories-and-git.md) |  |
| NFR-OPS-02 | [non-functional-requirements.md](non-functional-requirements.md) | [deployment-checklist.md](../planning/deployment-checklist.md) |  |
| NFR-OPS-03 | [non-functional-requirements.md](non-functional-requirements.md) | [environment-variables.md](../architecture/environment-variables.md) |  |
| NFR-OPS-04 | [non-functional-requirements.md](non-functional-requirements.md) | [deployment.md](../architecture/deployment.md), [deployment-checklist.md](../planning/deployment-checklist.md) |  |

## Related docs

- [functional requirements](functional-requirements.md)
- [non-functional requirements](non-functional-requirements.md)
- [grading checklist](grading-checklist.md)
- [domain business rules](../domain/business-rules.md)
