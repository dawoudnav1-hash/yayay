"""Parser for Australian tax provision / ruling / case references.

Turns free text such as "s 8-1 ITAA 1997", "section 109D of the ITAA 1936",
"Division 7A", "s 38-190 GST Act", "TR 2024/3" or "[2010] HCA 40" into
normalised references that can be matched against ``documents.legislative_refs``
(format ``'ITAA1997 s 8-1'``), ``documents.citation`` and ``chunks.anchor``.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

# --------------------------------------------------------------------------- acts

# canonical act code -> (display title, patterns)
ACTS: dict[str, tuple[str, list[str]]] = {
    "ITAA1997": (
        "Income Tax Assessment Act 1997",
        [r"income\s+tax\s+assessment\s+act\s+1997", r"itaa\s*(?:19)?97", r"1997\s+act"],
    ),
    "ITAA1936": (
        "Income Tax Assessment Act 1936",
        [r"income\s+tax\s+assessment\s+act\s+1936", r"itaa\s*(?:19)?36", r"1936\s+act"],
    ),
    "GSTA1999": (
        "A New Tax System (Goods and Services Tax) Act 1999",
        [
            r"a\s+new\s+tax\s+system\s+\(goods\s+and\s+services\s+tax\)\s+act(?:\s+1999)?",
            r"goods\s+and\s+services\s+tax\s+act(?:\s+1999)?",
            r"gst\s+act(?:\s+1999)?",
            r"gsta(?:\s*1999)?",
        ],
    ),
    "FBTAA1986": (
        "Fringe Benefits Tax Assessment Act 1986",
        [r"fringe\s+benefits\s+tax\s+assessment\s+act(?:\s+1986)?", r"fbtaa(?:\s*(?:19)?86)?", r"fbt\s+act"],
    ),
    "TAA1953": (
        "Taxation Administration Act 1953",
        [r"taxation\s+administration\s+act(?:\s+1953)?", r"taa\s*(?:19)?53", r"\btaa\b"],
    ),
    "SISA1993": (
        "Superannuation Industry (Supervision) Act 1993",
        [r"superannuation\s+industry\s+\(supervision\)\s+act(?:\s+1993)?", r"sis\s+act", r"sisa(?:\s*1993)?"],
    ),
    "SGAA1992": (
        "Superannuation Guarantee (Administration) Act 1992",
        [r"superannuation\s+guarantee\s+\(administration\)\s+act(?:\s+1992)?", r"sgaa(?:\s*1992)?", r"sg\s+act"],
    ),
    "ITRA1986": (
        "Income Tax Rates Act 1986",
        [r"income\s+tax\s+rates\s+act(?:\s+1986)?"],
    ),
    "ITTPA1997": (
        "Income Tax (Transitional Provisions) Act 1997",
        [r"income\s+tax\s+\(transitional\s+provisions\)\s+act(?:\s+1997)?", r"ittpa(?:\s*1997)?"],
    ),
}

ACT_TITLES = {k: v[0] for k, v in ACTS.items()}

_ACT_ALTS = []
for code, (_t, pats) in ACTS.items():
    for p in pats:
        _ACT_ALTS.append((code, p))
# longest patterns first so "income tax assessment act 1997" beats "1997 act"
_ACT_ALTS.sort(key=lambda cp: -len(cp[1]))
ACT_RE = re.compile("|".join(f"(?P<a{i}>{p})" for i, (_c, p) in enumerate(_ACT_ALTS)), re.I)


def _act_from_match(m: re.Match) -> str:
    for i, (code, _p) in enumerate(_ACT_ALTS):
        if m.group(f"a{i}"):
            return code
    raise ValueError("no act group")


# ----------------------------------------------------------------------- patterns

SECTION_NO = r"\d+[A-Z]{0,4}(?:-\d+[A-Z]{0,3})?"
SUBSEC = r"(?:\(\s*\w{1,6}\s*\))*"

SECTION_RE = re.compile(
    rf"""(?<![\w/])
    (?P<kw>ss?\.?|secs?\.?|sections?|subsections?|subss?\.?|paragraphs?|paras?\.?)\s*
    (?P<nums>{SECTION_NO}{SUBSEC}(?:\s*(?:,|and|or|&|to|-|–)\s*{SECTION_NO}{SUBSEC})*)
    """,
    re.I | re.X,
)
NUM_RE = re.compile(rf"(?P<n>{SECTION_NO})(?P<sub>{SUBSEC})", re.I)

DIV_RE = re.compile(
    r"(?<![\w])(?P<kw>sub-?divisions?|subdivs?\.?|divisions?|divs?\.?|parts?|pts?\.?)\s+"
    r"(?P<num>\d+[A-Z]{0,3}(?:-[A-Z0-9]+)?|[IVXL]+[A-Z]{0,3})\b",
    re.I,
)

# ATO rulings and determinations
RULING_PREFIXES = [
    "TR", "TD", "GSTR", "GSTD", "FBTR", "FBTD", "PCG", "LCR", "PR", "CR", "MT", "SGR", "SGD",
    "TA", "SMSFR", "SMSFD", "LI", "IT", "TPA", "WETR", "MRR", "LCG", "COG", "CLR", "SPR",
]
RULING_RE = re.compile(
    r"\b(?P<pfx>" + "|".join(sorted(RULING_PREFIXES, key=len, reverse=True)) + r")\s?(?P<yr>\d{4}|\d{2})\s*/\s*(?P<no>\d{1,4})\b"
    r"(?:\s*\((?P<suffix>[^)]{1,40})\))?",
)
ATOID_RE = re.compile(r"\bATO\s*ID\s*(?P<yr>\d{4})\s*/\s*(?P<no>\d{1,4})\b", re.I)
PSLA_RE = re.compile(r"\bPS\s*LA\s*(?P<yr>\d{4})\s*/\s*(?P<no>\d{1,3})\b", re.I)
IT_OLD_RE = re.compile(r"\b(?P<pfx>IT)\s?(?P<no>\d{2,4})\b(?!\s*/)")

COURTS = [
    "HCA", "FCAFC", "FCA", "FMCA", "FCCA", "FedCFamC2G", "AATA", "ARTA", "AATA", "NSWSC", "NSWCA",
    "VSC", "VSCA", "QSC", "QCA", "WASC", "WASCA", "SASC", "SASCFC", "TASSC", "ACTSC", "NTSC",
    "UKHL", "UKSC", "EWCA", "NZSC",
]
CASE_RE = re.compile(
    r"\[(?P<yr>\d{4})\]\s*(?P<court>" + "|".join(sorted(set(COURTS), key=len, reverse=True)) + r")\s+(?P<no>\d{1,5})\b"
)
REPORT_RE = re.compile(r"\((?P<yr>\d{4})\)\s*(?P<vol>\d{1,4})\s+(?P<rep>CLR|FCR|ATC|ATR|ALR|ALJR)\s+(?P<pg>\d{1,5})\b")

BINDING_COURTS = {"HCA", "FCAFC", "FCA"}


@dataclass(frozen=True)
class ProvisionRef:
    kind: str  # section | division | subdivision | part | ruling | case | act
    value: str  # normalised e.g. 'ITAA1997 s 8-1', 'TR 2024/3', '[2010] HCA 40'
    act: str | None = None
    number: str | None = None
    sub: str | None = None  # '(1)' etc
    raw: str = field(default="", compare=False)
    inferred_act: bool = field(default=False, compare=False)

    @property
    def anchor(self) -> str | None:
        if self.kind == "section" and self.number:
            return f"s {self.number}"
        if self.kind == "division" and self.number:
            return f"Div {self.number}"
        if self.kind == "subdivision" and self.number:
            return f"Subdiv {self.number}"
        if self.kind == "part" and self.number:
            return f"Pt {self.number}"
        return None

    def display(self) -> str:
        if self.kind in ("section", "division", "subdivision", "part") and self.act:
            short = SHORT_ACT.get(self.act, self.act)
            return f"{self.anchor}{self.sub or ''} {short}"
        return self.value


SHORT_ACT = {
    "ITAA1997": "ITAA 1997",
    "ITAA1936": "ITAA 1936",
    "GSTA1999": "GST Act",
    "FBTAA1986": "FBTAA 1986",
    "TAA1953": "TAA 1953",
    "SISA1993": "SIS Act",
    "SGAA1992": "SGAA 1992",
    "ITRA1986": "ITRA 1986",
    "ITTPA1997": "IT(TP)A 1997",
}

# Divisions / sections that clearly belong to a particular Act when no Act named
KNOWN_DIVISIONS = {
    "7A": "ITAA1936", "6": "ITAA1936", "6D": "ITAA1936", "13": "ITAA1936", "IVA": "ITAA1936",
    "III": "ITAA1936", "X": "ITAA1936", "XI": "ITAA1936", "IVC": "TAA1953",
}
GST_HINT = re.compile(r"\b(gst|goods and services tax|input tax credit|taxable supply|creditable|reverse charge|bas)\b", re.I)
FBT_HINT = re.compile(r"\b(fbt|fringe benefit)", re.I)
SUPER_HINT = re.compile(r"\b(superannuation guarantee|\bsg\b|smsf|sis act)", re.I)


def _infer_act(kind: str, number: str, context: str) -> str:
    n = number.upper()
    if kind in ("division", "part") and n in KNOWN_DIVISIONS:
        return KNOWN_DIVISIONS[n]
    if kind == "part" and re.fullmatch(r"[IVXL]+[A-Z]{0,3}", n):
        return "ITAA1936"
    if kind == "section":
        if "-" in n:
            # x-y numbering: ITAA 1997, GST Act, TAA Sch 1
            if GST_HINT.search(context):
                return "GSTA1999"
            return "ITAA1997"
        # unhyphenated: ITAA 1936 (s 109D, 177D, 23AG ...) or FBTAA (s 136) etc
        if FBT_HINT.search(context):
            return "FBTAA1986"
        return "ITAA1936"
    if kind in ("division", "subdivision"):
        if GST_HINT.search(context):
            return "GSTA1999"
        if re.fullmatch(r"\d+[A-Z]{1,2}", n) and int(re.match(r"\d+", n).group()) < 10:
            return "ITAA1936"
        return "ITAA1997"
    return "ITAA1997"


def _nearest_act(text: str, start: int, end: int, act_spans: list[tuple[int, int, str]]) -> str | None:
    # Following act, e.g. "s 8-1 ITAA 1997", "section 109D of the ITAA 1936", "s 8-1 of the Income Tax..."
    for s, e, code in act_spans:
        if s >= end:
            gap = text[end:s]
            if len(gap) <= 30 and re.fullmatch(r"[\s,]*(?:of\s+(?:the\s+)?|in\s+(?:the\s+)?|\(|)\s*", gap, re.I):
                return code
            break
    # Preceding act, e.g. "ITAA 1997 s 8-1", "the GST Act, s 38-190"
    prev = None
    for s, e, code in act_spans:
        if e <= start:
            prev = (s, e, code)
    if prev:
        gap = text[prev[1]:start]
        if len(gap) <= 6 and re.fullmatch(r"[\s,:]*", gap):
            return prev[2]
    return None


def parse_references(text: str) -> list[ProvisionRef]:
    """Extract normalised provision/ruling/case references from free text (deduplicated, in order)."""
    seen: set[str] = set()
    act_spans = [(m.start(), m.end(), _act_from_match(m)) for m in ACT_RE.finditer(text)]
    # single dominant act mentioned anywhere: use as fallback for unqualified refs of a compatible style
    mentioned_acts = [c for _s, _e, c in act_spans]

    positioned: list[tuple[int, ProvisionRef]] = []

    def add(ref: ProvisionRef, pos: int = 10**9) -> None:
        if ref.value not in seen:
            seen.add(ref.value)
            positioned.append((pos, ref))

    taken: list[tuple[int, int]] = []

    def overlaps(s: int, e: int) -> bool:
        return any(s < te and e > ts for ts, te in taken)

    # Rulings first (TR 2024/3 must not become "section")
    for m in RULING_RE.finditer(text):
        yr = m.group("yr")
        if len(yr) == 2:
            yr = ("19" if int(yr) > 50 else "20") + yr
        pfx = m.group("pfx")
        val = f"{pfx} {yr}/{int(m.group('no'))}"
        taken.append(m.span())
        add(ProvisionRef("ruling", val, raw=m.group(0)), m.start())
    for m in ATOID_RE.finditer(text):
        taken.append(m.span())
        add(ProvisionRef("ruling", f"ATO ID {m.group('yr')}/{int(m.group('no'))}", raw=m.group(0)), m.start())
    for m in PSLA_RE.finditer(text):
        taken.append(m.span())
        add(ProvisionRef("ruling", f"PS LA {m.group('yr')}/{int(m.group('no'))}", raw=m.group(0)), m.start())
    for m in CASE_RE.finditer(text):
        taken.append(m.span())
        add(ProvisionRef("case", f"[{m.group('yr')}] {m.group('court')} {int(m.group('no'))}", raw=m.group(0)), m.start())
    for m in REPORT_RE.finditer(text):
        taken.append(m.span())
        add(ProvisionRef("case", f"({m.group('yr')}) {m.group('vol')} {m.group('rep')} {m.group('pg')}", raw=m.group(0)), m.start())

    for m in DIV_RE.finditer(text):
        if overlaps(*m.span()):
            continue
        kw = m.group("kw").lower()
        kind = "subdivision" if kw.startswith("sub") else ("part" if kw.startswith(("part", "pt")) else "division")
        num = m.group("num").upper()
        if kind == "part" and not re.search(r"[IVXL\d]", num):
            continue
        act = _nearest_act(text, m.start(), m.end(), act_spans)
        inferred = act is None
        if act is None:
            act = mentioned_acts[0] if len(set(mentioned_acts)) == 1 and kind != "part" and num not in KNOWN_DIVISIONS else _infer_act(kind, num, text)
        abbrev = {"division": "Div", "subdivision": "Subdiv", "part": "Pt"}[kind]
        taken.append(m.span())
        add(ProvisionRef(kind, f"{act} {abbrev} {num}", act=act, number=num, raw=m.group(0), inferred_act=inferred), m.start())

    for m in SECTION_RE.finditer(text):
        if overlaps(*m.span()):
            continue
        kw = m.group("kw").lower()
        if kw.startswith("para"):
            continue  # paragraphs of rulings/cases are not provisions on their own
        nums_txt = m.group("nums")
        nums = list(NUM_RE.finditer(nums_txt))
        # Expand "ss 8-1 and 8-5"; ignore pure years
        act = _nearest_act(text, m.start(), m.end(), act_spans)
        for nm in nums:
            n = nm.group("n").upper()
            if re.fullmatch(r"(19|20)\d\d", n):
                continue
            sub = re.sub(r"\s+", "", nm.group("sub") or "") or None
            a = act
            inferred = a is None
            if a is None:
                if len(set(mentioned_acts)) == 1:
                    a = mentioned_acts[0]
                else:
                    a = _infer_act("section", n, text)
            taken.append(m.span())
            add(ProvisionRef("section", f"{a} s {n}", act=a, number=n, sub=sub, raw=m.group(0), inferred_act=inferred), m.start() + nm.start())

    # Bare act mentions (useful as filters)
    for s, e, code in act_spans:
        add(ProvisionRef("act", code, act=code, raw=text[s:e]), s + 10**8)
    positioned.sort(key=lambda t: t[0])
    return [r for _p, r in positioned]


def normalise_legislative_ref(ref: str) -> str:
    """Normalise a free-form legislative reference into 'ACT s N' form (best effort)."""
    refs = [r for r in parse_references(ref) if r.kind != "act"]
    return refs[0].value if refs else ref.strip()


def court_of(citation: str | None) -> str | None:
    if not citation:
        return None
    m = CASE_RE.search(citation)
    return m.group("court") if m else None
