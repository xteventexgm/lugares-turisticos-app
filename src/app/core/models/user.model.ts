export interface User {
  id?: string;
  _id?: string;
  username: string;
  role: 'admin' | 'usuario';
}
