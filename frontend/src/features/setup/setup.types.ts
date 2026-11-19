export interface SetupStatus {
  setupRequired: boolean;
}

export interface CompleteSetupRequest {
  email: string;
  password: string;
  language: string;
}

export interface SetupFormValues extends CompleteSetupRequest {
  confirmation: string;
}

export interface CompleteSetupResponse {
  id: string;
  email: string;
}
