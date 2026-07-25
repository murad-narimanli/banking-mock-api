import Fastify from "fastify";
import { z } from "zod";
import {
  accounts,
  auditLog,
  beneficiaries,
  cards,
  createTransfer,
  permissions,
  transactions,
  users
} from "./store";

const app = Fastify({ logger: true });

app.addHook("onRequest", async (request, reply) => {
  reply.header("Access-Control-Allow-Origin", "*");
  reply.header("Access-Control-Allow-Headers", "authorization, content-type");
  reply.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");

  if (request.method === "OPTIONS") {
    return reply.send();
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4)
});

const otpSchema = z.object({
  challengeId: z.string(),
  otp: z.string().length(6)
});

const transferSchema = z.object({
  fromAccountId: z.string(),
  beneficiaryId: z.string(),
  amount: z.number().positive(),
  currency: z.enum(["AZN", "USD", "EUR"]),
  note: z.string().max(140).optional()
});

app.get("/health", async () => ({
  status: "ok",
  service: "banking-mock-api",
  timestamp: new Date().toISOString()
}));

app.post("/auth/login", async (request) => {
  const body = loginSchema.parse(request.body);
  const user = users.find((item) => item.email === body.email) ?? users[0];

  return {
    challengeId: `otp_${Date.now()}`,
    maskedPhone: user.maskedPhone,
    expiresInSeconds: 120
  };
});

app.post("/auth/otp/verify", async (request) => {
  const body = otpSchema.parse(request.body);

  return {
    accessToken: `demo_access_${body.challengeId}`,
    refreshToken: `demo_refresh_${body.challengeId}`,
    expiresInSeconds: 900,
    user: users[0],
    permissions
  };
});

app.post("/auth/refresh", async () => ({
  accessToken: `demo_access_${Date.now()}`,
  expiresInSeconds: 900
}));

app.get("/me", async () => ({
  user: users[0],
  permissions
}));

app.get("/permissions", async () => ({ permissions }));

app.get("/accounts", async () => ({ accounts }));

app.get("/cards", async () => ({ cards }));

app.get("/transactions", async (request) => {
  const querySchema = z.object({
    accountId: z.string().optional(),
    direction: z.enum(["credit", "debit"]).optional(),
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(10)
  });
  const query = querySchema.parse(request.query);
  const filtered = transactions.filter((transaction) => {
    const accountMatches = query.accountId ? transaction.accountId === query.accountId : true;
    const directionMatches = query.direction ? transaction.direction === query.direction : true;
    return accountMatches && directionMatches;
  });
  const start = (query.page - 1) * query.pageSize;

  return {
    data: filtered.slice(start, start + query.pageSize),
    page: query.page,
    pageSize: query.pageSize,
    total: filtered.length
  };
});

app.post("/transfers", async (request, reply) => {
  const body = transferSchema.parse(request.body);
  const account = accounts.find((item) => item.id === body.fromAccountId);
  const beneficiary = beneficiaries.find((item) => item.id === body.beneficiaryId);

  if (!account || !beneficiary) {
    return reply.status(404).send({
      code: "TRANSFER_TARGET_NOT_FOUND",
      message: "Account or beneficiary was not found"
    });
  }

  if (account.currency !== body.currency) {
    return reply.status(422).send({
      code: "CURRENCY_MISMATCH",
      message: "Transfer currency must match the source account currency"
    });
  }

  if (account.balance < body.amount) {
    return reply.status(422).send({
      code: "INSUFFICIENT_FUNDS",
      message: "Account balance is not enough for this transfer"
    });
  }

  const transfer = createTransfer(body);
  return reply.status(201).send({ transfer });
});

app.get("/beneficiaries", async () => ({ beneficiaries }));

app.post("/beneficiaries", async (request, reply) => {
  const body = z
    .object({
      name: z.string().min(2),
      iban: z.string().min(16),
      bank: z.string().min(2)
    })
    .parse(request.body);
  const beneficiary = { id: `ben_${Date.now()}`, ...body };
  beneficiaries.push(beneficiary);
  return reply.status(201).send({ beneficiary });
});

app.get("/audit-log", async () => ({ auditLog }));

app.get("/exports/transactions", async () => ({
  exportId: `exp_${Date.now()}`,
  status: "ready",
  formats: ["pdf", "xlsx", "csv"],
  downloadUrls: {
    csv: "/exports/transactions/csv",
    pdf: "/exports/transactions/pdf",
    xlsx: "/exports/transactions/xlsx"
  }
}));

app.get("/exports/transactions/:format", async (request, reply) => {
  const params = z.object({ format: z.enum(["csv", "pdf", "xlsx"]) }).parse(request.params);
  const contentType = params.format === "csv" ? "text/csv" : "application/octet-stream";
  reply.header("content-type", contentType);
  reply.header("content-disposition", `attachment; filename=\"transactions.${params.format}\"`);

  if (params.format === "csv") {
    return "id,date,title,amount,currency\ntr_1001,2026-07-24,Salary payment,4200,AZN";
  }

  return {
    message: `${params.format.toUpperCase()} binary export is simulated in this mock API`,
    generatedAt: new Date().toISOString()
  };
});

const port = Number(process.env.PORT ?? 4000);

app.listen({ port, host: "0.0.0.0" }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
