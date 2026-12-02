/** @jest-environment node */
// The agent-harness case study (M4-02): its shape, and proof that its numbers and its code excerpt come from the
// sources. Copy and traceability: docs/plans/2026-10-18-M4-agent-harness.md. If the excerpted source file changes, re-copy the
// excerpt from the file (and update the plan's line numbers); never loosen the verbatim check.
import fs from 'node:fs';
import path from 'node:path';
import { getProjectBySlug, type Project } from '@/lib/data';

const ROOT = path.resolve(__dirname, '../../..');
const BRIEF = fs.readFileSync(path.join(ROOT, 'docs/notes/evidence-agent-harness.md'), 'utf8');
const AGENT_HARNESS = process.env.AGENT_HARNESS_DIR ?? '/home/mh550/projects/agent-harness';
// Jest reports this as skipped (not passed) on a machine without the agent-harness checkout.
const itWithSource = fs.existsSync(AGENT_HARNESS) ? it : it.skip;

const project = getProjectBySlug('agent-harness') as Project;
const cs = project?.caseStudy;

describe('agent-harness entry', () => {
  it('has the header fields from the plan', () => {
    expect(project).toBeDefined();
    expect(project.title.startsWith('Agent Harness')).toBe(true);
    expect(project.company).toBe('Personal · open source');
    expect(project.categories).toEqual(['systems', 'process', 'ai']);
    expect(project.order).toBe(1);
    expect(project.featured).toBe(true);
    expect(project.githubUrl).toBe('https://github.com/mh550/agent-harness');
  });

  it('has exactly 4 metrics carrying 55, 52, 374 and 2.53', () => {
    const values = project.metrics!.map((m) => m.value);
    expect(values).toHaveLength(4);
    ['55', '52', '374', '2.53'].forEach((n, i) => expect(values[i]).toContain(n));
  });

  it('has five non-empty method steps', () => {
    const steps = Object.values(cs!.method);
    expect(steps).toHaveLength(5);
    for (const text of steps) expect(text.trim()).not.toBe('');
  });

  it('has the six decisions in order', () => {
    expect(cs!.decisions.map((d) => d.id)).toEqual(['D-H1', 'D-H2', 'D-H4', 'D-H5', 'D-H11', 'D-H17']);
  });

  it('has 8 iterations (D27, then N2), each dated Sep, Oct or Nov', () => {
    expect(cs!.iterations).toHaveLength(8);
    for (const it of cs!.iterations!) expect(it.when).toMatch(/^(Sep|Oct|Nov)/);
  });

  it('has exactly 6 lessons (five from M4, the suite measurement from N2), each with a broke and a rule', () => {
    expect(cs!.lessons).toHaveLength(6);
    for (const l of cs!.lessons) {
      expect(l.broke.trim()).not.toBe('');
      expect(l.rule.trim()).not.toBe('');
    }
  });

  it('links the n8n reporter page (N2)', () => {
    expect(cs!.links).toContainEqual(expect.objectContaining({ href: '/projects/n8n-home', kind: 'doc' }));
  });

  it('states the merge invariant with its ignored-paths caveat, never as byte-for-byte (N2; AH lib/record.sh merge_one)', () => {
    expect(JSON.stringify(project)).not.toMatch(/byte-for-byte/);
    expect(cs!.method.verify).toMatch(/outside the paths the suite never reads/);
  });

  it('links the repo and this site update', () => {
    const hrefs = cs!.links.map((l) => l.href);
    expect(hrefs).toContain('https://github.com/mh550/agent-harness');
    expect(cs!.links).toContainEqual(
      expect.objectContaining({
        label: 'This site update, built by the harness',
        href: 'https://github.com/mh550/portfolio_site/pulls?q=is%3Apr+harness',
      }),
    );
  });

  it("credits Claude Code agents and Michael's process design (D10)", () => {
    expect(cs!.builtWith).toMatch(/Claude Code agents/);
    expect(cs!.builtWith).toMatch(/I designed the process/);
  });
});

describe('agent-harness code excerpt', () => {
  const snippets = project?.detail.codeSnippets ?? [];

  it('is one snippet of at most 25 lines, titled with its repo path', () => {
    expect(snippets).toHaveLength(1);
    expect(snippets[0].code.split('\n').length).toBeLessThanOrEqual(25);
    expect(snippets[0].title).toMatch(/lib\/(driver\.sh|record\.sh|metrics\.mjs)/);
  });

  itWithSource('appears verbatim in its source file', () => {
    const file = snippets[0].title.match(/lib\/(driver\.sh|record\.sh|metrics\.mjs)/)![0];
    const source = fs.readFileSync(path.join(AGENT_HARNESS, file), 'utf8');
    expect(source).toContain(snippets[0].code);
  });
});

describe('agent-harness traceability', () => {
  it('every digit run in the November rows and lessons appears in the evidence brief (N2)', () => {
    const text = [...cs!.iterations!.slice(6), ...cs!.lessons.slice(5)].map((x) => JSON.stringify(x)).join(' ');
    for (const n of new Set(text.match(/\d[\d,.]*\d|\d/g) ?? [])) expect(BRIEF).toContain(n);
  });

  it('every number in every metric value appears in the evidence brief', () => {
    const runs = project.metrics!.flatMap((m) => m.value.match(/\d+(?:\.\d+)?/g) ?? []);
    expect(runs).toEqual(['55', '52', '374', '2.53']);
    // Bounded, so '55' isn't satisfied by '155' or '1,550'.
    for (const n of runs) expect(BRIEF).toMatch(new RegExp(`(?<![\\d.,])${n.replace('.', '\\.')}(?![\\d])`));
  });

  it('the outcome carries the since-October sums and keeps the Oct 17 strip (N4, Michael 2026-12-01; AH ledger/runs.jsonl)', () => {
    const outcome = project.detail.outcome;
    expect(outcome).toMatch(/Oct 21 and Nov 11.*29 more times across 7 projects.*520 of 521 features passing/);
    expect(outcome).not.toMatch(/is a v3 run too/);
    expect(project.metrics!.map((m) => m.value)).toEqual(['55', '52', '+374', '≈ $2.53']);
    for (const n of new Set(outcome.match(/\d[\d,.]*\d|\d/g) ?? [])) expect(BRIEF).toContain(n);
  });

  it('every decision id appears in the evidence brief', () => {
    for (const { id } of cs!.decisions) expect(BRIEF).toMatch(new RegExp(`${id}(?!\\d)`));
  });

  it('publishes no hostname, notification service or raw journal path', () => {
    const text = JSON.stringify(project);
    // '.ts' + '.net' so this file doesn't trip content-guard.test.ts's own scan of src/
    for (const banned of ['.ts' + '.net', 'ntfy', 'journal/raw']) expect(text).not.toContain(banned);
  });
});

describe('agent-harness claims the sources support (M4-05 fact check)', () => {
  it('counts the 71 features as planned, not attempted (14 never ran: AH ledger/debrief.md)', () => {
    expect(project.detail.outcome).toContain('71 features planned');
    expect(JSON.stringify(project)).not.toMatch(/attempted/);
  });

  it('tells the dependency story as it is now: after lists since v3.1, lanes since Oct 26 (AH docs/architecture.md § 6, decisions lanes)', () => {
    expect(cs!.lessons[4].rule).toMatch(/after list/);
    expect(cs!.lessons[4].rule).toMatch(/lanes/);
    expect(cs!.lessons[4].rule).not.toMatch(/proposed/);
  });

  it('keeps the quoted "spent" and the one-project scope of the 29–40 s verifies', () => {
    expect(cs!.lessons[0].broke).toContain('counted as failed attempts');
    expect(cs!.lessons[2].broke).toMatch(/^On one project/);
  });

  it('gives every iteration a diagram line of at most 8 words', () => {
    for (const it of cs!.iterations!) {
      expect(it.short?.trim()).toBeTruthy();
      expect(it.short!.split(/\s+/).length).toBeLessThanOrEqual(8);
    }
  });
});

describe('agent-harness diagrams (M4-03)', () => {
  it('uses the architecture diagram and the evolution diagram', () => {
    const project = getProjectBySlug('agent-harness')!;
    expect(project.detail.architectureDiagram).toBe('agent-harness');
    expect(project.caseStudy!.extraDiagrams).toEqual(['harness-evolution']);
  });
});
