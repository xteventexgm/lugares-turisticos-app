import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiService } from './api.service';
import { User } from '../models/user.model';
import { Preferences } from '@capacitor/preferences';

const TOKEN_KEY = 'jwt-token';
const USER_KEY = 'user-data';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private tokenSubject = new BehaviorSubject<string | null>(null);

  constructor(private api: ApiService) {
    this.loadToken();
  }

  async loadToken() {
    const token = await Preferences.get({ key: TOKEN_KEY });
    if (token && token.value) {
      this.tokenSubject.next(token.value);
    }
    const user = await Preferences.get({ key: USER_KEY });
    if (user && user.value) {
      this.currentUserSubject.next(JSON.parse(user.value));
    }
  }

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  get isAdmin(): boolean {
    return this.currentUserValue?.role === 'admin';
  }

  register(credentials: any): Observable<any> {
    return this.api.post('/auth/register', credentials).pipe(
      tap(async (res: any) => {
        if (res.token) {
          await this.saveData(res.token, res.user);
        }
      })
    );
  }

  login(credentials: any): Observable<any> {
    return this.api.post('/auth/login', credentials).pipe(
      tap(async (res: any) => {
        if (res.token) {
          await this.saveData(res.token, res.user);
        }
      })
    );
  }

  async logout() {
    await Preferences.remove({ key: TOKEN_KEY });
    await Preferences.remove({ key: USER_KEY });
    this.tokenSubject.next(null);
    this.currentUserSubject.next(null);
  }

  private async saveData(token: string, user: User) {
    await Preferences.set({ key: TOKEN_KEY, value: token });
    await Preferences.set({ key: USER_KEY, value: JSON.stringify(user) });
    this.tokenSubject.next(token);
    this.currentUserSubject.next(user);
  }
}
