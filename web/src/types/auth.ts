/** کدهای خطای ورود — همان LoginErrorCode نسخهٔ .NET */
export type LoginErrorCode =
  | "UsernameRequired"
  | "UsernameTooShort"
  | "UsernameInvalidChars"
  | "PasswordRequired"
  | "PasswordTooShort"
  | "CaptchaRequired"
  | "CaptchaWrong";

export interface LoginFieldError {
  field: "username" | "password" | "captcha";
  code: LoginErrorCode;
  message: string;
}

export interface LoginValidation {
  isValid: boolean;
  errors: LoginFieldError[];
}

export type LoginStatus = "Success" | "InvalidCredentials" | "LockedOut";

export interface LoginOutcome {
  status: LoginStatus;
  remainingAttempts: number;
  message: string | null;
}

export interface SessionUser {
  username: string;
  displayName: string;
  role: "مدیر سامانه" | "حسابدار ارشد" | "کارشناس بودجه";
  signedInAt: string;
  remember: boolean;
  guest?: boolean;
}
