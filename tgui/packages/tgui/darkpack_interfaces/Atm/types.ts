import type { BooleanLike } from 'tgui-core/react';

export type ATMData = {
  logged_in: BooleanLike;
  card: BooleanLike;
  entered_code: string | number | null;
  atm_balance: number;

  // These exist only after the PIN was entered:
  account_balance: number;
  account_holder: string;
};
