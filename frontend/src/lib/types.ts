export type Tokens = {
  access_token: string;
  expires_in: number;
  csrf_token: string;
};

export type Info = {
  first_name: string;
  middle_name: string;
  last_name: string;
  country: string;
  phone: string;
  phone_country: string;
};

export type Profile = Info & {
  user_id: number;
  full_name: string;
  position: string;
  skills: string[];
};

export type User = {
  id: number;
  email: string;
  role: string;
  profile: Profile | null;
};