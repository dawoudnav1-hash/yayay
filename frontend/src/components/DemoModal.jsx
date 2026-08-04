import { useState } from "react";
import axios from "axios";
import { ArrowRight, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { toast } from "./ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const EMPTY = { name: "", email: "", company: "", note: "" };

export default function DemoModal({ open, onOpenChange }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API}/leads`, {
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim(),
        note: form.note.trim() || null,
      });
      toast.success("Request received.", {
        description: "Our team will reach out within one business day.",
      });
      setForm(EMPTY);
      onOpenChange(false);
    } catch (err) {
      toast.error("Something went wrong.", {
        description: "Please check your details and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/35 outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl border-line p-8" data-testid="demo-modal">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl tracking-tight text-ink">
            Book a demo
          </DialogTitle>
          <DialogDescription className="text-ink/55">
            See Vert run a real close. We'll tailor the walkthrough to your
            team's stack.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-2 space-y-4" data-testid="demo-form">
          <div>
            <label htmlFor="demo-name" className="mb-1.5 block text-xs font-semibold text-ink/60">
              Full name
            </label>
            <input
              id="demo-name"
              data-testid="demo-name-input"
              required
              minLength={2}
              value={form.name}
              onChange={set("name")}
              placeholder="Alex Morgan"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="demo-email" className="mb-1.5 block text-xs font-semibold text-ink/60">
              Work email
            </label>
            <input
              id="demo-email"
              data-testid="demo-email-input"
              type="email"
              required
              value={form.email}
              onChange={set("email")}
              placeholder="alex@company.com"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="demo-company" className="mb-1.5 block text-xs font-semibold text-ink/60">
              Company
            </label>
            <input
              id="demo-company"
              data-testid="demo-company-input"
              required
              minLength={2}
              value={form.company}
              onChange={set("company")}
              placeholder="Northloop Logistics"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="demo-note" className="mb-1.5 block text-xs font-semibold text-ink/60">
              Anything we should know? <span className="font-normal text-ink/40">(optional)</span>
            </label>
            <textarea
              id="demo-note"
              data-testid="demo-note-input"
              rows={3}
              value={form.note}
              onChange={set("note")}
              placeholder="Team size, ERP, close timeline…"
              className={`${inputCls} resize-none`}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            data-testid="demo-submit-btn"
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition-colors duration-300 hover:bg-brand active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending…
              </>
            ) : (
              <>
                Request demo
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </>
            )}
          </button>
          <p className="text-center text-xs text-ink/40">
            We'll reach out within one business day.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
