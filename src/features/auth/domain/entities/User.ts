export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
}

export interface LoginInput { email: string; password: string; remember: boolean }
export interface SignupInput { name: string; email: string; company: string; password: string }
