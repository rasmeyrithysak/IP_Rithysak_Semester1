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

## Week 10b: Playwright

**1. Why create events through the API but book through the page?**
Creating events through the page is slow and would test the same form again in every test. Booking is the behaviour being tested, so it has to go through the page like a real user; using only the API would miss broken buttons, forms and navigation.

**2. A bug only Playwright can find**
A wrong WEB_ORIGIN (CORS) setting on the API would make the browser block every request. The component tests use a fake API, so no real request or CORS check ever happens.

**3. Why is toHaveURL reliable?**
`toHaveURL` keeps retrying until the URL matches or times out. `page.url()` reads the URL once, possibly before the app has navigated.

**4. Passes alone, fails in the full suite**
One cause is shared data, where another test changes what this one reads. Another is timing under parallel load. I would run with `--workers=1`: if it still fails, look at test order and shared data; if it passes, look at parallelism, and check the trace.

**5. What does the E2 mock prove?**
It proves the page shows the 409 message and enables the Book button again. It does not prove the real API returns a 409 in that situation or uses that response format.
