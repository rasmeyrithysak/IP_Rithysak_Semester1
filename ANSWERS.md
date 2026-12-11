# Week 10: Explain it

## 1. Two bugs the unit tests can never find
A missing unique constraint or a broken migration cannot be found, because the fake PrismaService never touches a real schema. A route that forgot its JwtAuthGuard is also invisible, because the unit tests call the service directly. E2E tests find both, since they send real HTTP requests to the whole app with a real database.

## 2. Why e2e tests use their own database, reset it, and run one file at a time
A separate database means the tests cannot delete or change my development data. Resetting before every test gives each one the same known starting state, so results do not depend on test order. The files share that one database, so running them in parallel would let one file reset or change data while another is using it.

## 3. Why "find first, then create" does not stop a double click
Both requests can run the find before either one has saved a booking, so both see nothing and both create one. The unique constraint is checked by the database itself when the row is inserted, so only one insert succeeds. The other gets P2002, its transaction rolls back, and the API returns 409.

## 4. Does 100% coverage mean no bugs?
No. Coverage only shows that lines ran, not that every case or rule was checked. Before Part C, the booking service could have had every line covered while a student could still book the same event twice, because there was no line for the missing rule.

## 5. Why test what is sent and what the user sees
Those are the behaviours that matter to the user and to the API. The component's variables can be renamed or restructured without changing behaviour, and these tests will still pass. They fail only when something real breaks.
