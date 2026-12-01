export type Recipient = 'user' | 'c1' | 'c2';
export type AlertKind = 'step1' | 'step2' | 'step3' | 'followup';
export interface SentAlert { kind: AlertKind; day: number; recipient: Recipient; sentAt: Date | null }
export interface ContactState { tier: 1 | 2; optedOut: boolean; introduced: boolean }
export interface UserState {
  userId: string; deadline: string; timezone: string;
  busy: boolean; busyChangedAt: Date | null;
  profileCreatedAt: Date; deadlineChangedAt: Date;
  checkins: Date[];                       // last 48h is enough
  openSilence: { id: string; missedDeadlineAt: Date; startedAt: Date } | null;
  alerts: SentAlert[];                    // for the open silence only
  contacts: ContactState[];
}
export type Action =
  | { type: 'startSilence'; missedDeadlineAt: Date }
  | { type: 'send'; kind: AlertKind; day: number; recipient: Recipient };
