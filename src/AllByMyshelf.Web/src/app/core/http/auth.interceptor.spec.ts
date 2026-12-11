import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@auth0/auth0-angular';
import { Observable, of, throwError } from 'rxjs';
import { Mock } from 'vitest';

import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';

interface UrlCase {
  apiBaseUrl: string;
  requestUrl: string;
}

// Request URLs are written as the services build them: `${apiBaseUrl}/api/v1/...`.
const apiRequests: UrlCase[] = [
  { apiBaseUrl: 'http://localhost:5000', requestUrl: 'http://localhost:5000/api/v1/books' },
  { apiBaseUrl: 'http://localhost:5000/', requestUrl: 'http://localhost:5000//api/v1/books' },
  { apiBaseUrl: 'https://localhost:7208', requestUrl: 'https://localhost:7208/api/v1/books' },
  { apiBaseUrl: 'https://API.example.com:443', requestUrl: 'https://api.example.com/api/v1/books' },
  {
    apiBaseUrl: 'http://localhost:5000/backend',
    requestUrl: 'http://localhost:5000/backend/api/v1/books',
  },
  {
    apiBaseUrl: 'http://localhost:5000/backend/',
    requestUrl: 'http://localhost:5000/backend//api/v1/books',
  },
  { apiBaseUrl: '', requestUrl: '/api/v1/books' },
  { apiBaseUrl: '/backend', requestUrl: '/backend/api/v1/books' },
  { apiBaseUrl: 'backend', requestUrl: 'backend/api/v1/books' },
];

const otherRequests: UrlCase[] = [
  { apiBaseUrl: 'http://localhost:5000', requestUrl: 'https://nominatim.openstreetmap.org/search' },
  { apiBaseUrl: 'http://localhost:5000', requestUrl: 'https://overpass-api.de/api/interpreter' },
  { apiBaseUrl: '', requestUrl: 'https://nominatim.openstreetmap.org/search' },
  { apiBaseUrl: 'http://localhost', requestUrl: 'http://localhost.example.com/api/v1/books' },
  {
    apiBaseUrl: 'https://api.example.com',
    requestUrl: 'https://api.example.com.example.net/api/v1/books',
  },
  { apiBaseUrl: 'http://localhost:5000', requestUrl: 'http://localhost:50001/api/v1/books' },
  { apiBaseUrl: 'http://localhost:5000', requestUrl: 'https://localhost:5000/api/v1/books' },
  {
    apiBaseUrl: 'http://localhost:5000',
    requestUrl: 'http://localhost:5000@example.com/api/v1/books',
  },
  {
    apiBaseUrl: 'http://localhost:5000',
    requestUrl: 'https://example.com/?next=http://localhost:5000/',
  },
  {
    apiBaseUrl: 'http://localhost:5000/backend',
    requestUrl: 'http://localhost:5000/backend-other/api/v1/books',
  },
  { apiBaseUrl: 'http://localhost:5000/backend', requestUrl: 'http://localhost:5000/api/v1/books' },
  {
    apiBaseUrl: 'http://localhost:5000/backend',
    requestUrl: 'http://localhost:5000/backend/../other',
  },
  { apiBaseUrl: '', requestUrl: '//example.com/api/v1/books' },
  { apiBaseUrl: '/backend', requestUrl: '/backend-other/api/v1/books' },
];

describe('authInterceptor', () => {
  const configuredApiBaseUrl = environment.apiBaseUrl;
  let getAccessTokenSilently: Mock<() => Observable<string>>;
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    getAccessTokenSilently = vi.fn(() => of('test-token'));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { getAccessTokenSilently } },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    environment.apiBaseUrl = configuredApiBaseUrl;
    httpTesting.verify();
  });

  describe('requests to our API', () => {
    for (const { apiBaseUrl, requestUrl } of apiRequests) {
      it(`adds the token to "${requestUrl}" when apiBaseUrl is "${apiBaseUrl}"`, () => {
        environment.apiBaseUrl = apiBaseUrl;

        http.get(requestUrl).subscribe();

        const { request } = httpTesting.expectOne(requestUrl);
        expect(request.headers.get('Authorization')).toBe('Bearer test-token');
      });
    }

    it('adds the token to a request with query parameters', () => {
      http.get(`${configuredApiBaseUrl}/api/v1/books`, { params: { page: 2 } }).subscribe();

      const { request } = httpTesting.expectOne(`${configuredApiBaseUrl}/api/v1/books?page=2`);
      expect(request.headers.get('Authorization')).toBe('Bearer test-token');
    });
  });

  describe('all other requests', () => {
    for (const { apiBaseUrl, requestUrl } of otherRequests) {
      it(`adds no token to "${requestUrl}" when apiBaseUrl is "${apiBaseUrl}"`, () => {
        environment.apiBaseUrl = apiBaseUrl;

        http.get(requestUrl).subscribe();

        const { request } = httpTesting.expectOne(requestUrl);
        expect(request.headers.has('Authorization')).toBe(false);
        expect(getAccessTokenSilently).not.toHaveBeenCalled();
      });
    }

    it('passes the request through unchanged', () => {
      const url = 'https://overpass-api.de/api/interpreter';

      http
        .post(url, 'data=query', {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
        .subscribe();

      const { request } = httpTesting.expectOne(url);
      expect(request.method).toBe('POST');
      expect(request.body).toBe('data=query');
      expect(request.headers.keys()).toEqual(['Content-Type']);
    });

    it('sends the request even when Auth0 cannot issue a token', () => {
      getAccessTokenSilently.mockReturnValue(throwError(() => new Error('login_required')));
      const url = 'https://nominatim.openstreetmap.org/search';
      let failure: unknown;

      http.get(url).subscribe({ error: (error: unknown) => (failure = error) });

      expect(failure).toBeUndefined();
      httpTesting.expectOne(url);
    });
  });
});
