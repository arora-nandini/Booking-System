# Test Report – Book My Event

## 1. Overview

The backend test suite was executed using Jest, Supertest, and MongoDB Memory Server.

**Execution date:** 13 December 2026

## 2. Test Summary

| Metric | Result |
|---|---:|
| Total test suites | 5 |
| Test suites passed | 5 |
| Total tests | 59 |
| Tests passed | 59 |
| Tests failed | 0 |
| Snapshots | 0 |

**Overall Result: PASS**

## 3. Test Coverage

| Coverage Metric | Percentage |
|---|---:|
| Statements | 81.41% |
| Branches | 63.07% |
| Functions | 93.33% |
| Lines | 81.41% |

## 4. Test Suites

The following test suites passed:

1. `auth.test.js` – User registration and authentication.
2. `bookings.test.js` – Ticket booking, booking history, cancellation, and seat management.
3. `events.test.js` – Event API functionality.
4. `eventModel.test.js` – Event model validation.
5. `authMiddleware.test.js` – Authentication middleware.

## 5. Frontend Build Verification

The React frontend production build was successfully generated using:

```bash
npm run build
```

Build result: **Successful**

## 6. Manual Functional Testing

The following application workflows were manually tested:

- User registration and login.
- Event listing and searching.
- Ticket booking.
- Viewing personal bookings.
- Booking cancellation.
- Admin event management.
- Adding available seats.

Result: All tested workflows functioned as expected.

## 7. Conclusion

The backend test suite completed successfully with all 59 tests passing across five test suites. The backend achieved 81.41% statement coverage and 93.33% function coverage.

The frontend production build was also successful, and the main application workflows were verified manually.
