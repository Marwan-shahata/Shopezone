import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User } from '../models/user.model';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {

  // ─── STEP 1: Attach userId as Authorization header ───
  const userId = localStorage.getItem('userId');

  let clonedReq = req;

  if (userId) {
    // We CLONE the request — HTTP requests are immutable in Angular
    // Never modify the original request directly
    clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${userId}`
      }
    });
  }

  // ─── STEP 2: Watch the response using tap() ───
  // tap() lets us READ the response for side effects
  // WITHOUT modifying it — the component gets the
  // original response unchanged
  return next(clonedReq).pipe(
    tap((event: HttpEvent<unknown>) => {

      // Only process completed HTTP responses
      if (event instanceof HttpResponse) {

        const isLoginUrl = req.url.includes('/users?email');
        const isArray = Array.isArray(event.body);

        // ─── STEP 3: Save on Login ───
        // Only save when this is the login endpoint
        // AND the response array is not empty
        if (isLoginUrl && isArray) {
          const users = event.body as User[];

          if (users.length > 0) {
            const user = users[0];

            // Save userId as string (e.g. "1" or "2")
            localStorage.setItem('userId', user.id.toString());

            // Save full user object as JSON string
            localStorage.setItem('currentUser', JSON.stringify(user));
          }
        }
      }
    })
  );
};
