# Vert Marketing Website — PRD

## Original Problem Statement
Design the Vert marketing website: messaging, information architecture, and copy for Vert — an AI-native Finance Workspace (AI finance agents, AI financial analyst, accounting intelligence, workflow automation, month-end close, reconciliations, journal entries, reporting, workpapers, dashboards, finance knowledge, human approvals, audit trails). Category: "The AI Finance Workspace" — NOT accounting software/ERP/spreadsheet. Audience: mid-market finance teams (controllers, FP&A, accounting managers, CFOs). Tone: Stripe-clear, Apple-simple, Linear-opinionated, Cursor-technical, Ramp-professional, Vercel-minimal. Sections: Hero, Social proof, Problem, Solution, How It Works (5 steps), Capabilities cards, Why Vert comparison, ROI, Security, FAQ, Final CTA.

## User Choices (Aug 4, 2026)
- Fully built live React landing page (not a copy doc)
- Light, clean premium visual direction (Stripe/Ramp style)
- Working "Book a demo" form that saves enquiries for later review
- Animated visuals (framer-motion, lenis, kinetic hero)
- Awwwards-level craft: masked line-by-line hero reveal, numbered manifesto chapters, slow editorial marquee, parallax product moment
- Reference product UI screenshot provided (dark sidebar command workspace, kanban workflow board) — recreated as hero product mock

## User Personas
- Controller / Accounting Manager: cares about close speed, auditability, approvals
- FP&A / Financial Analyst: cares about grounded answers, variance analysis, reporting
- CFO: cares about ROI, visibility, control, security

## Architecture
- Frontend: React 19 + Tailwind + framer-motion 11 + lenis smooth scroll + shadcn/ui (dialog, accordion, sonner). Fonts: Outfit (display) + Manrope (body). Palette: paper #F9F9F8, ink #0A0A0A, brand deep forest green #05483F.
- Backend: FastAPI, POST/GET /api/leads (name, email, company, optional note) → MongoDB `demo_leads` collection.
- All sections in /app/frontend/src/components/*.jsx; motion helpers in components/motion.js.

## Implemented (Aug 4, 2026)
- Kinetic hero: masked line-by-line H1 reveal, dual CTA, trust statement, parallax Vert product mock recreating the real UI (dark sidebar, In Progress / Needs Attention / Ready for Review board, Ask Vert, Inbox)
- Social proof: slow logo marquee (fictional placeholder wordmarks), customer quote, 3 metric placeholders
- Problem: numbered manifesto chapters (01 Fragmentation, 02 Manual work, 03 Context switching, 04 Lost knowledge), sticky left heading
- Solution: "One workspace. Teammates, not tools." with 4 proof points + image with floating "Vert answered" card
- How It Works: 5-step vertical timeline
- Capabilities: 11-card bento grid (2 hero cards + 9 standard)
- Why Vert: comparison table vs accounting software, generic AI, spreadsheets & BI, point automation
- ROI: dark stat band (3× close, 80% recon automated, 12+ hrs saved, 0 undocumented actions)
- Security: 5 trust items (audit trails, permissions, approvals, privacy, reliable outputs)
- FAQ: 7-question accordion (differentiation, accuracy, team impact, implementation, integrations, data protection, pricing)
- Final CTA: brand-green section "Stop stitching finance together."
- Working demo modal → POST /api/leads → toast confirmation; GET /api/leads for review
- Verified: curl POST/GET leads OK; UI form submission saved lead "Jamie Cole / Caldera Health"; all sections screenshot-verified; no console errors

## Updates (Aug 27, 2026)
- Removed the SocialProof section from the homepage per visual edit request.
- Tightened the top-of-page flow so the Hero now transitions directly into the Problem section.
- Verified visually: Hero, navigation, and Problem section still render correctly with no layout gap or overflow.

## Messaging Rationale (why each decision positions Vert differently)
- "The AI workspace finance runs on" — claims a category (workspace/OS) instead of a feature (automation/bookkeeping), mirroring how Linear/Vercel named their category.
- "Teammates, not tools" — separates from copilot/chatbot framing; agents execute, humans approve.
- "Context, not prompts" / "Execution, not suggestions" — repeated as tags on hero capability cards; direct attack on generic AI chat.
- Problem framed as tools, not people — respectful of the buyer (controllers) and sets up "one workspace" as the fix.
- Comparison table includes "Human approval built in" and "Complete audit trail" as rows — trust is treated as a product capability, not fine print (key vs generic AI).
- FAQ answers "Will Vert replace our finance team?" head-on — pre-empts the #1 objection of the persona.
- Placeholder logos are fictional wordmarks — avoids falsely claiming real brands as customers.

## Backlog
- P0: (none — core delivered)
- P1: Admin view page for saved demo leads (currently curl/DB only)
- P1: Reintroduce social proof later only if real customer logos/quotes are available
- P2: Interactive product tour / live demo sandbox
- P2: Email notification on new lead (Resend)
- P2: Blog/content hub, careers page, legal pages (privacy, terms)
- P2: Localized versions, OG/Twitter meta images

## Next Tasks
1. Build /admin leads viewer (table of demo requests, mark-contacted)
2. Swap placeholder social proof for real logos/quotes/metrics when provided
3. Add lead notification email via Resend
4. Add OG meta image + favicon set
