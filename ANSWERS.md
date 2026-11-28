# Week 6 Answers

1. Yes, DELETE is still idempotent. Idempotent means that sending the same request many times leaves the server in the same state as sending it once. After the first call the event is gone, and after the second call it is still gone. Only the response changes (204 then 404), not the state of the server.

2. The browser blocks it. It checks the Access-Control-Allow-Origin header, and if the page's origin (port 5173) is not allowed, it refuses to give the response to the JavaScript. curl is not a browser and does not enforce CORS, so it just prints the response.

3. Nest creates it, not the controller. Nest's dependency injection container builds EventsService once when the app starts. It then passes that same single instance into the controller's constructor, so only one is created.

4. `forbidNonWhitelisted: true` in the ValidationPipe in `setup.ts` refuses it with 400. Without it, `whitelist: true` would silently remove `booked`. Without both options, `booked: 50` would reach the service and the client could set a value that only the server should control.

5. The service holds the business rules, and every path goes through it (any controller, tests, other clients). The controller only maps HTTP to service calls. A rule only in the Vue form can be skipped by anyone who sends a request directly, and only the server knows the real number of seats left at the moment of booking.