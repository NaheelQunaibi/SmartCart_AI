# SmartCart AI – Design Patterns

## 1. Repository Pattern
- **Implementation:** `backend/src/repositories/UserRepository.js`, `ProductRepository.js`, and `CartRepository.js`.
- **Purpose:** Encapsulates SQL/data-access operations behind repository methods. Controllers and services do not need to construct SQL for these entities.
- **Why selected:** Keeps persistence concerns separate from HTTP handling and makes database access easier to maintain and test.
- **Example:** `ProductRepository.list()` handles product filtering and pagination; `productController.list` only coordinates the request and response.

## 2. Strategy Pattern
- **Implementation:** `backend/src/patterns/OrderStatusStrategy.js`, used by `OrderService.updateStatus()`.
- **Purpose:** Applies a transition strategy for each valid order status change.
- **Why selected:** The business rules require the order lifecycle Pending → Shipped → Delivered. Encapsulating transitions avoids scattered conditional logic and makes future transitions independently extensible.
- **Example:** `PendingToShipped` and `ShippedToDelivered` allow valid transitions; invalid transitions return HTTP 400.

## Role and security enforcement
JWT authentication is implemented in `backend/src/middleware/auth.js`; role checks are applied per route. CUSTOMER and ADMIN permissions follow the Phase 2 SRS.
