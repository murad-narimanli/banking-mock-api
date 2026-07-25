export const users = [
  {
    id: "usr_murad",
    email: "murad@example.com",
    fullName: "Murad Nerimanli",
    role: "corporate-admin",
    locale: "az",
    maskedPhone: "+994 ** *** 44 22"
  }
];

export const permissions = [
  "accounts:read",
  "cards:read",
  "transactions:read",
  "transfers:create",
  "transfers:approve",
  "beneficiaries:manage",
  "audit:read",
  "exports:create"
];

export const accounts = [
  {
    id: "acc_azn_current",
    name: "AZN Current Account",
    iban: "AZ21BANK0000000000000001",
    currency: "AZN",
    balance: 12840.52,
    status: "active"
  },
  {
    id: "acc_usd_savings",
    name: "USD Savings",
    iban: "AZ21BANK0000000000000002",
    currency: "USD",
    balance: 8240.1,
    status: "active"
  }
];

export const cards = [
  {
    id: "card_visa_platinum",
    accountId: "acc_azn_current",
    product: "Visa Platinum",
    maskedPan: "4589 **** **** 2041",
    balance: 2180.42,
    status: "active"
  },
  {
    id: "card_business",
    accountId: "acc_azn_current",
    product: "Mastercard Business",
    maskedPan: "5522 **** **** 9018",
    balance: 9720,
    status: "active"
  }
];

export const transactions = [
  {
    id: "tr_1001",
    accountId: "acc_azn_current",
    date: "2026-07-24",
    title: "Salary payment",
    category: "Income",
    amount: 4200,
    currency: "AZN",
    direction: "credit"
  },
  {
    id: "tr_1002",
    accountId: "acc_usd_savings",
    date: "2026-07-23",
    title: "Cloud subscription",
    category: "Software",
    amount: 49,
    currency: "USD",
    direction: "debit"
  },
  {
    id: "tr_1003",
    accountId: "acc_azn_current",
    date: "2026-07-22",
    title: "Vendor transfer",
    category: "Business",
    amount: 1250,
    currency: "AZN",
    direction: "debit"
  }
];

export const beneficiaries = [
  {
    id: "ben_aysel",
    name: "Aysel Mammadova",
    iban: "AZ77BANK0000000000000455",
    bank: "Demo Bank"
  },
  {
    id: "ben_caspian",
    name: "Caspian Digital LLC",
    iban: "AZ88BANK0000000000000821",
    bank: "Enterprise Bank"
  }
];

export const auditLog = [
  {
    id: "audit_1",
    action: "OTP_VERIFIED",
    actor: "murad@example.com",
    resource: "auth",
    createdAt: "2026-07-26T08:42:00.000Z"
  },
  {
    id: "audit_2",
    action: "TRANSFER_CREATED",
    actor: "murad@example.com",
    resource: "transfers",
    createdAt: "2026-07-26T08:38:00.000Z"
  }
];

interface TransferInput {
  fromAccountId: string;
  beneficiaryId: string;
  amount: number;
  currency: "AZN" | "USD" | "EUR";
  note?: string;
}

export function createTransfer(input: TransferInput) {
  const transfer = {
    id: `trf_${Date.now()}`,
    status: "pending-approval",
    fee: Math.max(0.4, input.amount * 0.002),
    createdAt: new Date().toISOString(),
    ...input
  };

  auditLog.unshift({
    id: `audit_${Date.now()}`,
    action: "TRANSFER_CREATED",
    actor: "murad@example.com",
    resource: transfer.id,
    createdAt: transfer.createdAt
  });

  return transfer;
}

