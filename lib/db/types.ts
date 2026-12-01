export interface ProfileRow {
  id: string;
  name: string;
  deadline: string; // 'HH:MM:SS'
  timezone: string;
  locale: 'en' | 'tl';
  busy: boolean;
  busy_changed_at: string | null;
  deadline_changed_at: string;
  created_at: string;
}

export interface ContactRow {
  id: string;
  user_id: string;
  tier: 1 | 2;
  name: string;
  email: string;
  opted_out: boolean;
  opt_out_token: string;
  introduced_at: string | null;
  created_at: string;
}

export interface CheckinRow {
  id: string;
  user_id: string;
  at: string;
}

export interface SilenceRow {
  id: string;
  user_id: string;
  missed_deadline_at: string;
  started_at: string;
  resolved_at: string | null;
}

export interface AlertRow {
  id: string;
  silence_id: string;
  user_id: string;
  kind: 'step1' | 'step2' | 'step3' | 'followup';
  day: number;
  recipient: 'user' | 'c1' | 'c2';
  sent_at: string | null;
  channel: string;
  created_at: string;
}

export interface EmailLogRow {
  id: string;
  user_id: string;
  kind: 'headsup' | 'test' | 'alert' | 'safe';
  created_at: string;
}

export interface OptoutRow {
  user_id: string;
  email: string;
}
