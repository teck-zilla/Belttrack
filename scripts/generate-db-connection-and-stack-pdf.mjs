#!/usr/bin/env node
/**
 * scripts/generate-db-connection-and-stack-pdf.mjs
 *
 * Generates docs/database-connection-and-tech-stack.pdf
 * Explains how the BeltTrack Next.js web application connects to Supabase PostgreSQL
 * via Prisma ORM and @supabase/ssr, and documents the complete technology stack.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 52;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM_MARGIN = 54;

const COLORS = {
  primary: '#1B2A4A',
  body: '#252A33',
  muted: '#5C6470',
  accent: '#2563EB',
  line: '#D8DCE3',
  panel: '#F4F6FA',
  warning: '#9A6700',
  success: '#176B3A'
};

function hexToRgb(hex) {
  const clean = hex.replace('#', '').slice(0, 6);
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255
  ].map((value) => value.toFixed(4));
}

function escapePdfText(value) {
  return String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\r/g, '')
    .replace(/\t/g, '  ');
}

class PdfDocument {
  constructor() {
    this.pages = [];
    this.current = null;
    this.y = 0;
  }

  addPage() {
    this.current = { streams: [] };
    this.pages.push(this.current);
    this.y = PAGE_HEIGHT - MARGIN;

    this.raw('1 1 1 rg');
    this.raw(`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT} re f`);

    const [r, g, b] = hexToRgb(COLORS.primary);
    this.raw(`${r} ${g} ${b} rg`);
    this.raw(`0 ${PAGE_HEIGHT - 7} ${PAGE_WIDTH} 7 re f`);

    this.text('BELTTRACK DATABASE CONNECTIVITY & TECH STACK', MARGIN, PAGE_HEIGHT - 30, 8.5, 'F2', COLORS.primary);
    this.text('System Reference Guide', PAGE_WIDTH - MARGIN - 105, PAGE_HEIGHT - 30, 8, 'F1', COLORS.muted);
    this.text('Supabase PostgreSQL, Prisma ORM, Next.js SSR & Security Layer', MARGIN, PAGE_HEIGHT - 43, 7.5, 'F1', COLORS.muted);
    this.rule(PAGE_HEIGHT - 51);

    this.y = PAGE_HEIGHT - 72;
  }

  ensureSpace(height) {
    if (this.y - height < BOTTOM_MARGIN) {
      this.addPage();
    }
  }

  raw(value) {
    this.current.streams.push(value);
  }

  text(value, x, y, size = 10, font = 'F1', color = COLORS.body) {
    const [r, g, b] = hexToRgb(color);
    this.raw('BT');
    this.raw(`/${font} ${size} Tf`);
    this.raw(`${r} ${g} ${b} rg`);
    this.raw(`${x} ${y} Td`);
    this.raw(`(${escapePdfText(value)}) Tj`);
    this.raw('ET');
  }

  rule(y, color = COLORS.line, width = 1) {
    const [r, g, b] = hexToRgb(color);
    this.raw(`${r} ${g} ${b} RG`);
    this.raw(`${width} w`);
    this.raw(`${MARGIN} ${y} m ${PAGE_WIDTH - MARGIN} ${y} l s`);
  }

  panel(height, color = COLORS.panel) {
    const [r, g, b] = hexToRgb(color);
    this.raw(`${r} ${g} ${b} rg`);
    this.raw(`${MARGIN} ${this.y - height} ${CONTENT_WIDTH} ${height} re f`);
  }

  wrap(text, maxWidth, size, font) {
    const widthFactor = font === 'F4' ? 0.6 : font === 'F2' ? 0.58 : 0.51;
    const maxChars = Math.max(8, Math.floor(maxWidth / (size * widthFactor)));
    const output = [];

    for (const rawLine of String(text).split('\n')) {
      const words = rawLine.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);
      if (words.length === 0) {
        output.push('');
        continue;
      }

      let line = '';
      for (const word of words) {
        if (word.length > maxChars) {
          if (line) {
            output.push(line);
            line = '';
          }
          let remaining = word;
          while (remaining.length > maxChars) {
            output.push(remaining.slice(0, maxChars));
            remaining = remaining.slice(maxChars);
          }
          line = remaining;
          continue;
        }

        const candidate = line ? `${line} ${word}` : word;
        if (candidate.length > maxChars) {
          output.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }

      if (line) output.push(line);
    }

    return output;
  }

  paragraph(text, options = {}) {
    const size = options.size ?? 9.2;
    const font = options.font ?? 'F1';
    const color = options.color ?? COLORS.body;
    const lineHeight = options.lineHeight ?? 12.5;
    const indent = options.indent ?? 0;
    const prefix = options.prefix ?? '';
    const maxWidth = CONTENT_WIDTH - indent;

    const lines = this.wrap(text, maxWidth, size, font);
    lines.forEach((line, index) => {
      this.ensureSpace(lineHeight);
      const actual = index === 0 ? `${prefix}${line}` : `${' '.repeat(prefix.length)}${line}`;
      this.text(actual, MARGIN + indent, this.y, size, font, color);
      this.y -= lineHeight;
    });
    this.y -= options.after ?? 3;
  }

  bullet(text, options = {}) {
    this.paragraph(text, { indent: 12, prefix: '- ', lineHeight: 12, size: 8.8, ...options });
  }

  code(lines) {
    const codeLines = Array.isArray(lines) ? lines : [lines];
    const height = 14 + codeLines.length * 10;
    this.ensureSpace(height + 6);
    this.panel(height);
    let lineY = this.y - 12;
    for (const line of codeLines) {
      this.text(line, MARGIN + 10, lineY, 7.6, 'F4', COLORS.body);
      lineY -= 10;
    }
    this.y -= height + 8;
  }

  heading(text) {
    this.ensureSpace(32);
    this.y -= 5;
    this.text(text.toUpperCase(), MARGIN, this.y, 10, 'F2', COLORS.primary);
    this.y -= 6;
    this.rule(this.y, COLORS.accent, 1.2);
    this.y -= 12;
  }

  subheading(text) {
    this.ensureSpace(22);
    this.text(text, MARGIN, this.y, 9.2, 'F2', COLORS.primary);
    this.y -= 11;
  }

  labelValue(label, value) {
    this.ensureSpace(13);
    this.text(label, MARGIN, this.y, 8.2, 'F2', COLORS.muted);
    this.text(value, MARGIN + 125, this.y, 8.2, 'F1', COLORS.body);
    this.y -= 11.5;
  }

  callout(title, text, tone = 'accent') {
    const color = tone === 'success' ? COLORS.success : tone === 'warning' ? COLORS.warning : COLORS.accent;
    const lines = this.wrap(text, CONTENT_WIDTH - 24, 8.5, 'F1');
    const height = 22 + lines.length * 11;

    this.ensureSpace(height + 6);
    this.panel(height);
    const [r, g, b] = hexToRgb(color);
    this.raw(`${r} ${g} ${b} RG`);
    this.raw('2 w');
    this.raw(`${MARGIN} ${this.y - height} m ${MARGIN} ${this.y} l s`);

    this.text(title, MARGIN + 12, this.y - 11, 8.2, 'F2', color);
    let lineY = this.y - 22;
    for (const line of lines) {
      this.text(line, MARGIN + 12, lineY, 8.5, 'F1', COLORS.body);
      lineY -= 11;
    }
    this.y -= height + 8;
  }

  finish() {
    const totalPages = this.pages.length;
    this.pages.forEach((page, index) => {
      const [r, g, b] = hexToRgb(COLORS.muted);
      page.streams.push(`${r} ${g} ${b} RG`);
      page.streams.push('0.6 w');
      page.streams.push(`${MARGIN} ${BOTTOM_MARGIN - 10} m ${PAGE_WIDTH - MARGIN} ${BOTTOM_MARGIN - 10} l s`);
      page.streams.push('BT');
      page.streams.push('/F1 7.2 Tf');
      page.streams.push(`${r} ${g} ${b} rg`);
      page.streams.push(`${MARGIN} ${BOTTOM_MARGIN - 24} Td`);
      page.streams.push(`(BeltTrack Database Connectivity & Tech Stack  |  Page ${index + 1} of ${totalPages}) Tj`);
      page.streams.push('ET');
    });

    return this.build();
  }

  build() {
    const objects = [];
    const catalogId = 1;
    const pagesRootId = 2;
    const regularFontId = 3;
    const boldFontId = 4;
    const italicFontId = 5;
    const codeFontId = 6;

    objects.push({
      id: regularFontId,
      content: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'
    });
    objects.push({
      id: boldFontId,
      content: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
    });
    objects.push({
      id: italicFontId,
      content: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>'
    });
    objects.push({
      id: codeFontId,
      content: '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'
    });

    let objectCount = 6;
    const pageObjectIds = [];

    for (const page of this.pages) {
      const stream = page.streams.join('\n');
      const streamBuffer = Buffer.from(stream, 'utf8');
      objectCount += 1;
      const contentId = objectCount;
      objects.push({
        id: contentId,
        content: `<< /Length ${streamBuffer.length} >>\nstream\n${stream}\nendstream`
      });

      objectCount += 1;
      const pageId = objectCount;
      pageObjectIds.push(pageId);
      objects.push({
        id: pageId,
        content: `<< /Type /Page /Parent ${pagesRootId} 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${regularFontId} 0 R /F2 ${boldFontId} 0 R /F3 ${italicFontId} 0 R /F4 ${codeFontId} 0 R >> >> /Contents ${contentId} 0 R >>`
      });
    }

    objects.push({ id: catalogId, content: `<< /Type /Catalog /Pages ${pagesRootId} 0 R >>` });
    objects.push({
      id: pagesRootId,
      content: `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`
    });

    const allObjects = objects.sort((a, b) => a.id - b.id);
    let pdf = '%PDF-1.4\n%BT\n';
    const offsets = [];

    for (const object of allObjects) {
      offsets.push(Buffer.byteLength(pdf, 'utf8'));
      pdf += `${object.id} 0 obj\n${object.content}\nendobj\n`;
    }

    const startXref = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${allObjects.length + 1}\n0000000000 65535 f \n`;
    for (const offset of offsets) {
      pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${allObjects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

    return Buffer.from(pdf, 'utf8');
  }
}

const doc = new PdfDocument();
doc.addPage();

// Header
doc.text('BeltTrack Database Connectivity & Tech Stack', MARGIN, doc.y, 18, 'F2', COLORS.primary);
doc.y -= 18;
doc.text('Architectural Reference: How the Web Application Connects to PostgreSQL & Technology Inventory', MARGIN, doc.y, 9.6, 'F1', COLORS.accent);
doc.y -= 20;

doc.labelValue('Document Date:', 'December 2026');
doc.labelValue('Application Runtime:', 'Next.js 16.4.6 (App Router) on Node.js >=20.9.0');
doc.labelValue('Database Engine:', 'Supabase PostgreSQL via Prisma ORM 6.4.1');
doc.labelValue('Auth & Session Layer:', 'Supabase Auth (@supabase/ssr 0.12.7 + @supabase/supabase-js 2.118.0)');
doc.y -= 4;

doc.callout(
  'ARCHITECTURAL PRINCIPLE: FAIL-CLOSED TENANT ISOLATION',
  'BeltTrack never allows the browser to talk directly to PostgreSQL tables. Every database read and write passes through Next.js App Router API routes, where Supabase JWT verification, Prisma query scoping (school_id), and PostgreSQL Row-Level Security (RLS) work together to enforce strict school-level data isolation.',
  'accent'
);

doc.heading('1. End-to-End Database Connection Topology');
doc.paragraph('BeltTrack separates identity verification (Supabase Auth) from structured multi-tenant domain data (PostgreSQL accessed through Prisma ORM).');

doc.code([
  '[ Browser (React 19 UI + @supabase/ssr) ]',
  '       |  HTTPS Requests + HTTP-only Supabase Session Cookies',
  '       v',
  '[ Next.js Edge/Proxy Layer (src/proxy.ts) ]',
  '       |-- 1. Upstash Redis Rate Limiting (@upstash/ratelimit)',
  '       |-- 2. Same-Origin CSRF Validation (src/lib/csrf.ts)',
  '       |-- 3. Per-Request CSP Nonce Injection',
  '       |-- 4. supabase.auth.getUser() Token Refresh',
  '       v',
  '[ Next.js API Route Handlers (src/app/api/**) ]',
  '       |-- 1. Zod Payload Validation (src/lib/validation/schemas.ts)',
  '       |-- 2. Server Auth Guard (src/lib/auth-guard.ts)',
  '       |      Resolves supabaseUid -> PostgreSQL User -> schoolId',
  '       |-- 3. Scoped Prisma Extension (src/lib/prisma-extension.ts)',
  '       v',
  '[ Dual PostgreSQL Channels (prisma/schema.prisma) ]',
  '       |-- Runtime Queries: DATABASE_URL (:6543?pgbouncer=true)',
  '       |-- Migrations/DDL:  DIRECT_URL   (:5432 session connection)',
  '       v',
  '[ Supabase PostgreSQL Engine ]',
  '       |-- 14 school_id-scoped tables + VerificationCode',
  '       |-- RLS Policies using app.current_school_id & app.current_user_id'
]);

doc.heading('2. How the Web App Connects to the Database');

doc.subheading('A. Dual Connection Strings (Pooler vs. Direct)');
doc.paragraph('In prisma/schema.prisma, Prisma is configured with two PostgreSQL URLs to remain compatible with serverless Next.js deployments on Vercel:');
doc.bullet('DATABASE_URL (Port 6543 with ?pgbouncer=true): Used by PrismaClient at runtime for all application queries. Routes through Supabase PgBouncer transaction pooling so serverless functions do not exhaust PostgreSQL connection limits.');
doc.bullet('DIRECT_URL (Port 5432): Used exclusively by Prisma CLI migrations (npm run db:migrate and npm run db:push) for DDL schema changes that cannot run over transaction-mode PgBouncer.');

doc.subheading('B. Next.js Singleton Client & Boot Validation');
doc.bullet('Singleton Pool (src/lib/prisma.ts): Stores PrismaClient on globalThis.prisma during development so Next.js hot reloads do not open duplicate database connection pools.');
doc.bullet('Fail-Closed Startup (src/instrumentation.ts -> src/lib/env-validation.ts): When the Node.js runtime boots, validateEnvironment() verifies DATABASE_URL, DIRECT_URL, Supabase keys, Upstash Redis, and SMTP credentials. In production, missing or placeholder values throw a fatal error instead of degrading silently.');

doc.subheading('C. Supabase Client Triad (Identity & Auth Handshake)');
doc.bullet('Browser Client (src/lib/supabase/client.ts): Uses createBrowserClient(@supabase/ssr) for client-side auth state events (onAuthStateChange).');
doc.bullet('SSR Server Client (src/lib/supabase/server.ts): Uses createServerClient(@supabase/ssr) wired to Next.js async cookies() with path="/", sameSite="lax", and secure=true in production.');
doc.bullet('Admin Client (src/lib/supabase/admin.ts): Uses SUPABASE_SERVICE_ROLE_KEY strictly on the server for user provisioning, password resets, and scheduled account purges. Fails closed with HTTP 503 if unconfigured.');

doc.subheading('D. Multi-Tenant Enforcement Pipeline (Defense in Depth)');
doc.paragraph('When an authenticated request hits a protected API route (e.g. /api/attendance, /api/ledger, /api/techniques/verify):');
doc.bullet('Step 1 - Identity Guard (src/lib/auth-guard.ts): Calls supabase.auth.getUser() and queries prisma.user using supabaseUid (or normalized email). It verifies the account is ACTIVE (blocking PENDING_APPROVAL and DELETION_PENDING) and extracts schoolId strictly from the database record, never from the request body.');
doc.bullet('Step 2 - Prisma Query Extension (src/lib/prisma-extension.ts): createTenantPrisma(schoolId) wraps $allModels.$allOperations to inject schoolId into every read filter (where) and reject any write payload whose schoolId mismatches the session tenant.');
doc.bullet('Step 3 - Transaction RLS Binding (withTenantTransaction): Executes SELECT set_config(\'app.current_school_id\', ...) and SELECT set_config(\'app.current_user_id\', ...) inside a Prisma transaction so PostgreSQL FORCE ROW LEVEL SECURITY policies in prisma/rls_policies.sql enforce tenant boundaries at the SQL engine level.');

doc.heading('3. Database Schema Summary (15 Models, 8 Enums)');
doc.paragraph('Defined in prisma/schema.prisma with school_id foreign keys and composite indexes:');
doc.bullet('Core Tenancy & Identity: School, User (linked via supabase_uid), StudentProfile, GuardianStudent, VerificationCode.');
doc.bullet('Curriculum & Progression: RankTrack, Rank, Technique, TechniqueProgress.');
doc.bullet('Operations & Compliance: ClassSchedule, Attendance (server timestamped, idempotency-keyed), LedgerEntry (append-only, REC-[YEAR]-[DISCIPLINE]-[INCREMENT]), ReceiptCounter, InactivityAlert (>=10 days absent), DeletionRequest, AuditLog.');
doc.bullet('Domain Enums: Role (OWNER, COACH, STUDENT, GUARDIAN), MembershipStatus, DeletionTargetType, DeletionRequestStatus, PaymentMethod, TransactionType, TechniqueStatus, VerificationPurpose.');

doc.heading('4. Complete BeltTrack Technology Stack');

doc.code([
  'LAYER                    TECHNOLOGY / PACKAGE             VERSION    ROLE IN BELTTRACK',
  '----------------------------------------------------------------------------------------------',
  'Framework & Runtime      Next.js (App Router)             ^16.4.6    SSR, RSC, API routes, proxy.ts',
  '                         React & React DOM                ^19.3.1    Interactive UI & modal state',
  '                         Node.js                          >=20.9.0   Serverless & build runtime',
  'Language & Validation    TypeScript (strict mode)         ^5.6.3     End-to-end static type safety',
  '                         Zod                              ^4.6.7     Runtime payload & schema rules',
  'Database & ORM           PostgreSQL (Supabase hosted)     Managed    Primary ACID multi-tenant DB',
  '                         Prisma Client & CLI              ^6.4.1     Type-safe queries & migrations',
  'Auth & Identity          @supabase/ssr                    ^0.12.7    HTTP-only SSR cookie sessions',
  '                         @supabase/supabase-js            ^2.118.0   Auth & Admin SDK operations',
  'Styling & Tokens         Tailwind CSS / PostCSS           ^3.4.19    Token-mapped utility classes',
  '                         tokens-complete.json + audit.js  Custom     100% token compliance (0 hex)',
  '                         Lucide React + clsx/tw-merge     ^0.460.0   Accessible UI icons & classes',
  'Security & Rate Limit    @upstash/redis & ratelimit       1.41/2.2   Distributed IP rate limiting',
  '                         Node crypto / src/lib/csrf.ts    Built-in   HMAC cookies, OTP pepper, CSRF',
  'Email Delivery           Nodemailer                       ^10.5.0    SMTP 6-digit OTP verification',
  'Quality & CI/CD          ESLint + eslint-config-next      ^9.39.5    Static code analysis',
  '                         Node test runner + Playwright    ^1.65.1    32 unit tests + E2E specs',
  '                         GitHub Actions + Vercel          Cloud      CI gates, hourly purge, host'
]);

doc.heading('5. Key Integration Files Reference');
doc.bullet('prisma/schema.prisma & prisma/rls_policies.sql: Canonical data model, PgBouncer/Direct URLs, and SQL RLS policies.');
doc.bullet('src/lib/prisma.ts & src/lib/prisma-extension.ts: Singleton Prisma instance, $extends tenant isolation, and RLS transaction wrapper.');
doc.bullet('src/lib/supabase/client.ts, server.ts, admin.ts: Browser, SSR cookie, and privileged admin Supabase clients.');
doc.bullet('src/lib/auth-guard.ts & src/proxy.ts: Edge/proxy rate limiting, CSRF checks, CSP nonces, and fail-closed DB tenant resolution.');

const outputPath = path.resolve(__dirname, '../docs/database-connection-and-tech-stack.pdf');
fs.writeFileSync(outputPath, doc.finish());
console.log(`[BELTTRACK] Database & Tech Stack PDF successfully generated at: ${outputPath}`);
