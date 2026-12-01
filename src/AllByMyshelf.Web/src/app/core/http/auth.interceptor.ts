import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { switchMap, take } from 'rxjs/operators';
import { from } from 'rxjs';

import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // The access token is a credential for our API only; never send it anywhere else.
  if (!isApiRequest(req.url)) {
    return next(req);
  }

  const auth = inject(AuthService);

  return from(auth.getAccessTokenSilently()).pipe(
    take(1),
    switchMap((token) => {
      const authReq = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
      return next(authReq);
    }),
  );
};

/**
 * Whether a request URL has the same origin as `apiBaseUrl` and sits under its path.
 * Both are resolved against the document, as the browser does when sending, so an
 * empty or relative `apiBaseUrl` means the app's own origin.
 */
function isApiRequest(url: string): boolean {
  const api = new URL(environment.apiBaseUrl || '/', document.baseURI);
  const apiPath = api.pathname.replace(/\/*$/, '/'); // exactly one trailing slash
  const request = new URL(url, document.baseURI);

  return request.origin === api.origin && request.pathname.startsWith(apiPath);
}
