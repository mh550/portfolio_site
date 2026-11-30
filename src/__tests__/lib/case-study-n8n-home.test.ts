/** @jest-environment node */
// The n8n-home case study (N1): its shape, its one image, its code excerpt, and proof that every number and every
// decision id comes from docs/notes/evidence-n8n-home.md. Plan: docs/plans/2026-11-30-N1-n8n-home.md. If
// lib/intake.js changes in the n8n-home checkout, re-copy the excerpt (and the plan's line numbers); never loosen
// the verbatim check, and never loosen the privacy check to make content pass.
import fs from 'node:fs';
import path from 'node:path';
import { getProjectBySlug, type Project } from '@/lib/data';

const ROOT = path.resolve(__dirname, '../../..');
const BRIEF = fs.readFileSync(path.join(ROOT, 'docs/notes/evidence-n8n-home.md'), 'utf8');
const N8N_HOME = process.env.N8N_HOME_DIR ?? '/home/mh550/projects/n8n-home';
// Jest reports this as skipped (not passed) on a machine without the n8n-home checkout (Vercel, CI).
const itWithSource = fs.existsSync(N8N_HOME) ? it : it.skip;
const IMAGE = '/projects/n8n-home/10-event-intake.png';

const project = getProjectBySlug('n8n-home') as Project;
const cs = project?.caseStudy;

describe('n8n-home entry', () => {
  it('has the header fields from the plan', () => {
    expect(project).toBeDefined();
    expect(project.title.startsWith('n8n Harness Reporter')).toBe(true);
    expect(project.company).toBe('Personal · home server');
    expect(project.categories).toEqual(['integration', 'systems', 'ai']);
    expect(project.techStack[0]).toBe('n8n');
    expect(project.order).toBe(2);
    expect(project.featured).toBe(true);
  });

  it('links no repo while mh550/n8n-home is private (D105)', () => {
    expect(project.githubUrl).toBeUndefined();
    expect(project.demoUrl).toBeUndefined();
    expect(JSON.stringify(project)).not.toContain('github.com/mh550/n8n-home');
  });

  it("has exactly 4 metrics carrying 7, 85, 219 and 3 (Michael's choice)", () => {
    const values = project.metrics!.map((m) => m.value);
    expect(values).toEqual(['7', '85', '219', '3 lines']);
    expect(project.metrics![1].label).toContain('147 s');
  });

  it('has five non-empty method steps', () => {
    const steps = Object.values(cs!.method);
    expect(steps).toHaveLength(5);
    for (const text of steps) expect(text.trim()).not.toBe('');
  });

  it('has the six decisions in order', () => {
    expect(cs!.decisions.map((d) => d.id)).toEqual(['D-N7', 'D-N6', 'D-N2', 'D-N5', 'D-N28', 'D-N3']);
  });

  it('has no iterations and exactly 5 lessons, each with a broke and a rule', () => {
    expect(cs!.iterations).toBeUndefined();
    expect(cs!.lessons).toHaveLength(5);
    for (const l of cs!.lessons) {
      expect(l.broke.trim()).not.toBe('');
      expect(l.rule.trim()).not.toBe('');
    }
  });

  it('links the agent-harness page and nothing else', () => {
    expect(cs!.links).toEqual([{ label: 'Agent Harness, the system it reports on', href: '/projects/agent-harness', kind: 'doc' }]);
  });

  it("credits the harness run's Claude Code agents and Michael's design (D10)", () => {
    expect(cs!.builtWith).toMatch(/Claude Code agents/);
    expect(cs!.builtWith).toMatch(/I designed/);
  });

  it("uses the 'n8n-home' architecture diagram and no extra diagrams", () => {
    expect(project.detail.architectureDiagram).toBe('n8n-home');
    expect(cs!.extraDiagrams).toBeUndefined();
  });
});

describe('n8n-home image (D11, D105)', () => {
  it('uses the B6-10 canvas as the thumbnail and as the one gallery item, at its own 1600 × 900', () => {
    expect(project.thumbnail).toMatchObject({ type: 'image', src: IMAGE, width: 1600, height: 900 });
    expect(project.thumbnail!.alt.length).toBeGreaterThan(40);
    expect(project.detail.media).toHaveLength(1);
    expect(project.detail.media![0]).toMatchObject({ type: 'image', src: IMAGE, width: 1600, height: 900 });
    expect(project.detail.media![0].caption).toBeTruthy();
  });

  it('has the file under public/, at most 120 KB', () => {
    const file = path.join(ROOT, 'public', IMAGE);
    expect(fs.existsSync(file)).toBe(true);
    expect(fs.statSync(file).size).toBeLessThanOrEqual(120 * 1024);
  });
});

describe('n8n-home code excerpt', () => {
  const snippets = project?.detail.codeSnippets ?? [];

  it('is one snippet of at most 25 lines, titled with its repo path', () => {
    expect(snippets).toHaveLength(1);
    expect(snippets[0].code.split('\n').length).toBeLessThanOrEqual(25);
    expect(snippets[0].title).toMatch(/^lib\/intake\.js/);
  });

  itWithSource('appears verbatim in its source file', () => {
    const source = fs.readFileSync(path.join(N8N_HOME, 'lib/intake.js'), 'utf8');
    expect(source).toContain(snippets[0].code);
  });
});

describe('n8n-home traceability and privacy', () => {
  const text = JSON.stringify(project);

  it('every number in every metric value and label appears in the evidence brief', () => {
    const runs = project.metrics!.flatMap((m) => `${m.value} ${m.label}`.match(/\d+(?:\.\d+)?/g) ?? []);
    expect(runs).toEqual(['7', '85', '147', '219', '3']);
    // Bounded, so '7' isn't satisfied by '17' or '7.5'.
    for (const n of runs) expect(BRIEF).toMatch(new RegExp(`(?<![\\d.,])${n.replace('.', '\\.')}(?![\\d])`));
  });

  it('every digit run in the prose (outside the code excerpt) appears in the evidence brief', () => {
    const { codeSnippets: _code, ...detail } = project.detail;
    const prose = JSON.stringify({ ...project, detail, thumbnail: undefined });
    const runs = new Set(prose.match(/\d[\d,.]*\d|\d/g) ?? []);
    for (const n of runs) expect(BRIEF).toContain(n);
  });

  it('every decision id appears in the evidence brief', () => {
    for (const { id } of cs!.decisions) expect(BRIEF).toMatch(new RegExp(`D${id.slice(3)}(?!\\d)`));
  });

  it('publishes no notification service name, hostname, tailnet, user name, live path or port', () => {
    // '.ts' + '.net' so this file doesn't trip content-guard.test.ts's own scan of src/
    for (const banned of ['ntfy', '.ts' + '.net', 'taildf', 'pop-os', 'mh550', '/srv/', '5678', 'journal/raw']) {
      expect(text).not.toContain(banned);
    }
  });
});
