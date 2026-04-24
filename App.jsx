import React, { useState, useEffect, useMemo } from "react";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=JetBrains+Mono:wght@400;500;600&display=swap');`;

const CARDS = [
  // VALUATION
  { id: 1, cat: "Valuation", term: "WACC", def: "Your blended cost of money — equity + debt weighted by how much of each you use. It's the bar a deal has to clear to create value.", ex: "If 21cv funds the Warren James deal with 60% equity at 18% cost and 40% debt at 9% after-tax, WACC is ~14.4%. The deal's returns have to clear that." },
  { id: 2, cat: "Valuation", term: "DCF", def: "Project cash flows 5 years out, slap a terminal value on year 5, discount everything back at WACC. The number that falls out is what the business is 'worth' today. Garbage in, garbage out.", ex: "Running a DCF on Warren James's agency revenue tells you what today's cash flow stream is worth. Extremely sensitive to growth rate and WACC assumptions." },
  { id: 3, cat: "Valuation", term: "APV", def: "DCF's better cousin for LBOs. Value the business unlevered (as if 100% equity), then add the value of the tax shield from debt separately. Cleaner when capital structure is changing year to year.", ex: "Since an LBO'd Warren James pays down debt every year, APV gives you a truer picture than standard DCF." },
  { id: 4, cat: "Valuation", term: "SOTP", def: "Sum-of-the-parts. Value each business line at its own multiple, then add them up. The whole is often worth way more than the blended valuation suggests.", ex: "This is the money shot for the PE deck — value Warren James's agency ops at 7x, IP at 18x, production at 6x. Directly argues the arb thesis." },
  { id: 5, cat: "Valuation", term: "EV/EBITDA", def: "What the market pays for every dollar of operating cash flow. Agency comps trade 7–10x. Entertainment/IP trades 15–25x. That delta is the entire thesis.", ex: "Buy Warren James at 8x agency EBITDA, re-rate the IP-attached cash flow at 18x on exit. Same dollar, different multiple." },
  { id: 6, cat: "Valuation", term: "EV/Revenue", def: "Top-line multiple. Use when EBITDA is negative, noisy, or when the business is growth-stage. Less meaningful for cash-flow businesses like agencies.", ex: "You'd look at EV/Revenue for an early Punk Bunny-style CPG business before it's scaled to real EBITDA." },
  { id: 7, cat: "Valuation", term: "Comparable Companies", def: "Find 5–8 public businesses that look like your target, average their multiples, apply to your target's metrics. Trading comps — what public markets are paying right now.", ex: "For Warren James agency side: WPP, Publicis, Omnicom, IPG, Stagwell, S4 Capital." },
  { id: 8, cat: "Valuation", term: "Precedent Transactions", def: "What acquirers actually paid for similar businesses in real deals. Usually trades at a premium to trading comps because you're paying for control.", ex: "Range Media, Wasserman, OBB — any agency/talent transactions at known multiples are your precedents." },
  { id: 9, cat: "Valuation", term: "Terminal Value", def: "The value of the business beyond your forecast period. Usually 60–80% of total DCF value, which means your terminal assumptions matter way more than year-by-year modeling.", ex: "If you're not stress-testing terminal assumptions in the Warren James DCF, you're not really doing a DCF." },
  { id: 10, cat: "Valuation", term: "Gordon Growth", def: "Terminal value method: UFCF / (WACC − g). You're assuming perpetual growth at rate g. Keep g conservative (2–3%) or the valuation balloons to infinity.", ex: "Using 5% perpetual growth for Warren James = fantasy. 2.5% = defensible." },
  { id: 11, cat: "Valuation", term: "Exit Multiple", def: "Terminal value method #2: project year 5 EBITDA, multiply by an exit multiple. Always triangulate against Gordon Growth — if they're wildly different, something's wrong.", ex: "If Gordon Growth says $200M and exit multiple says $600M, one of your assumptions is broken." },
  { id: 12, cat: "Valuation", term: "Beta", def: "How much a stock moves relative to the market. Beta of 1.2 means it moves 20% more than the S&P. Feeds into CAPM to back into cost of equity.", ex: "Agency stocks typically have beta 1.0–1.4 — they swing with the ad market." },
  { id: 13, cat: "Valuation", term: "CAPM", def: "Re = Rf + β × ERP. That's it. The model everyone criticizes but still uses because there's nothing better. Plug in the 10-yr Treasury, beta from comps, ~5% equity risk premium.", ex: "Warren James cost of equity: 4.3% (Rf) + 1.2 (β) × 5% (ERP) = 10.3%." },
  { id: 14, cat: "Valuation", term: "Equity Risk Premium", def: "Extra return investors demand for owning stocks over Treasuries. Historically 4–6%. Damodaran publishes the current number monthly — just use his.", ex: "Going with ~5% ERP for the Warren James WACC buildup is the defensible middle." },
  { id: 15, cat: "Valuation", term: "Risk-Free Rate", def: "The 10-year Treasury yield. That's it. Today ~4.3%. It's the baseline everything else gets built on top of.", ex: "Every valuation you run starts with pulling the current 10-yr yield." },
  { id: 16, cat: "Valuation", term: "Unlevered Beta", def: "Beta with the effect of debt stripped out. Lets you compare businesses independent of capital structure. Step 1 when using public comps: unlever, average, relever to your target structure.", ex: "Pull betas for WPP, OMC, IPG, unlever them all using their D/E ratios, average, then relever at Warren James's post-close cap structure." },
  { id: 17, cat: "Valuation", term: "Levered Beta", def: "Beta with debt effects included. This is what public stocks actually trade at. You unlever to compare across cap structures, then relever for your specific deal.", ex: "Public comp levered betas look different than what Warren James's will be post-LBO — higher leverage, higher levered beta." },
  { id: 18, cat: "Valuation", term: "Enterprise Value", def: "The whole business including debt: market cap + debt − cash. This is what you're actually 'buying' in an acquisition. Always negotiate on EV, not equity value.", ex: "If Warren James has $20M net debt and you agree to $200M EV, equity check to sellers is $180M." },

  // LBO & DEAL STRUCTURE
  { id: 19, cat: "LBO & Structure", term: "LBO", def: "Buy a business mostly with borrowed money, make the business service the debt with its own cash flow, sell 5 years later with most of the debt paid down. Equity returns compound even if the business stays flat.", ex: "Path One for Warren James — raise a smaller equity check, lever up against their agency cash flow." },
  { id: 20, cat: "LBO & Structure", term: "MBO", def: "Management buyout. Existing management team teams up with PE to buy the company, usually from founders or a larger parent.", ex: "If Matt wanted to buy Warren James from current ownership with PE backing, that's an MBO." },
  { id: 21, cat: "LBO & Structure", term: "Sources & Uses", def: "The two-column table showing where every dollar of deal financing comes from (PE equity, bank debt, mezz, seller note) and where it goes (purchase price, fees, refi existing debt). Must balance.", ex: "First page of any LBO model. Build this before anything else." },
  { id: 22, cat: "LBO & Structure", term: "Senior Debt", def: "First-lien loan from banks. Cheapest debt, gets paid first in bankruptcy, has the tightest covenants. Usually 3–5x EBITDA for an agency.", ex: "On a $200M Warren James deal: ~$80M of senior debt from a bank syndicate." },
  { id: 23, cat: "LBO & Structure", term: "Subordinated Debt", def: "Sits behind senior debt. Higher yield to compensate for risk. Looser covenants. Second in line to get paid if things go sideways.", ex: "Fills the gap when senior lenders won't stretch to full leverage." },
  { id: 24, cat: "LBO & Structure", term: "Mezzanine", def: "Debt with equity kickers (warrants or PIK). Bridges the gap between senior debt and equity. 10–14% yield typically. More expensive than bank debt, cheaper than equity.", ex: "If you need $30M more than senior lenders will give, mezz fills the hole — but it costs you warrants." },
  { id: 25, cat: "LBO & Structure", term: "PIK", def: "Payment-in-kind. Instead of paying cash interest, the interest accrues and gets added to the principal. Preserves cash for operations. You pay it all at the end.", ex: "Seller notes in LBOs often PIK so the target's cash goes to senior debt paydown first." },
  { id: 26, cat: "LBO & Structure", term: "Covenants", def: "Rules in the debt agreement. Financial covenants (must maintain X leverage, Y coverage) and affirmative/negative covenants (can't do M&A without approval). Break them and the lender can call the loan.", ex: "A 5.5x leverage covenant on Warren James means if EBITDA drops, you're in breach even if you haven't missed a payment." },
  { id: 27, cat: "LBO & Structure", term: "Leverage Ratio", def: "Debt / EBITDA. 4x means you've borrowed 4 times annual cash flow. Agency LBOs typically land 4–6x. Higher = riskier but better equity returns if nothing goes wrong.", ex: "PE sponsors running Warren James at 5x leverage means ~$50M EBITDA gets $250M of debt." },
  { id: 28, cat: "LBO & Structure", term: "DSCR", def: "Debt service coverage ratio. EBITDA / (interest + principal payments). Lenders want >1.2x. If you can't cover your debt payments, the loan blows up.", ex: "A DSCR of 1.0 means you're generating exactly enough to service debt — no margin of safety." },
  { id: 29, cat: "LBO & Structure", term: "Sponsor Equity", def: "The PE firm's equity check into the deal. In an LBO this might be 30–40% of total deal value, with debt covering the rest.", ex: "If 21cv goes Path One, the PE firm backing you writes the sponsor equity check — you and Paul likely rollover into the cap table." },
  { id: 30, cat: "LBO & Structure", term: "Rollover Equity", def: "Instead of cashing out 100%, sellers roll some proceeds into equity in the new entity. Alignment play. Common ask: 10–30% rollover from founders.", ex: "If Matt's critical to Warren James, structure meaningful rollover to keep him motivated post-close." },
  { id: 31, cat: "LBO & Structure", term: "Seller Note", def: "Part of the purchase price paid as a loan from the seller to the buyer. Subordinated, often PIK. A bridge tool when you can't get enough third-party debt.", ex: "Warren James sellers might take 10% of purchase price as a 5-year PIK note to bridge the financing gap." },
  { id: 32, cat: "LBO & Structure", term: "Earnout", def: "Portion of purchase price contingent on the business hitting future targets. Bridges valuation gaps between buyer and seller. The devil is always in the definitions — what counts as EBITDA, who controls the business.", ex: "If Warren James projects $10M EBITDA and you only trust $7M, structure $3M as an earnout tied to hitting the number." },
  { id: 33, cat: "LBO & Structure", term: "Dividend Recap", def: "Once you've paid down some debt, lever the business back up and pay yourself a dividend. Returns cash to LPs without selling. Common play 2–3 years into an LBO.", ex: "Year 3, Warren James debt is down from 5x to 3x. Re-lever to 4.5x, pull $30M out, return to LPs. No exit needed." },

  // RETURNS & FUND ECONOMICS
  { id: 34, cat: "Returns & Fund Econ", term: "IRR", def: "Annualized return accounting for timing of cash flows. PE targets 20–25%+ gross IRR. Sensitive to early exits — a quick 2x is way better IRR than a slow 3x.", ex: "Flipping Warren James in 3 years at 2.5x = 36% IRR. Holding 7 years at 3x = 17% IRR. Time matters." },
  { id: 35, cat: "Returns & Fund Econ", term: "MOIC", def: "Multiple on invested capital. Put in $10M, got back $30M = 3x MOIC. Doesn't care about timing, just total multiple.", ex: "PE marketing likes MOIC because 3x sounds sexier than 17% IRR. Same deal, different frame." },
  { id: 36, cat: "Returns & Fund Econ", term: "Cash-on-Cash", def: "Annual cash return / equity invested. Simpler than IRR. For a cash-flowing business, this matters more than appreciation.", ex: "Warren James kicking out $8M/year on a $40M equity check = 20% cash-on-cash. Nice number for LPs." },
  { id: 37, cat: "Returns & Fund Econ", term: "TVPI", def: "Total value to paid-in capital. All distributions + remaining NAV, divided by what LPs put in. The headline fund performance number.", ex: "A 2.5x TVPI means for every $1 LPs committed, they have $2.50 in value (some realized, some paper)." },
  { id: 38, cat: "Returns & Fund Econ", term: "DPI", def: "Distributions to paid-in capital. How much cash LPs have actually received back vs. what they put in. DPI > 1 = LPs have gotten their money back.", ex: "Until DPI > 1, it's just paper gains. Real LPs care about DPI, not TVPI." },
  { id: 39, cat: "Returns & Fund Econ", term: "RVPI", def: "Residual value to paid-in capital. The unrealized portion. TVPI = DPI + RVPI. Until it's DPI, it's fiction.", ex: "A fund with 0.3 DPI and 2.2 RVPI is telling a story — and stories change when markets do." },
  { id: 40, cat: "Returns & Fund Econ", term: "Carry", def: "GP's share of profits above the hurdle. Standard is 20%. This is where PE makes real money — not the 2% management fee.", ex: "$200M fund makes $400M profit → $80M carry to GPs. That's the real check." },
  { id: 41, cat: "Returns & Fund Econ", term: "Hurdle Rate", def: "The return threshold LPs must hit before GPs get carry. Standard 8% IRR. Below that, no carry. Above that, the waterfall kicks in.", ex: "If Warren James returns 7% IRR, GP gets zero carry even though LPs made money. 8% is the wall." },
  { id: 42, cat: "Returns & Fund Econ", term: "Waterfall", def: "The rules for how profits get split between LPs and GPs. Typically: LPs get capital back, then preferred return (hurdle), then GP catch-up, then 80/20 split above.", ex: "Always read the waterfall before you sign anything. European vs. American waterfall = very different GP economics." },
  { id: 43, cat: "Returns & Fund Econ", term: "Management Fee", def: "2% of committed capital annually. Covers the GP's operating costs. On a $500M fund, that's $10M/year even before any deals close.", ex: "Fund fees create misaligned incentives — GPs get paid whether they invest well or not. Carry is the alignment piece." },
  { id: 44, cat: "Returns & Fund Econ", term: "Catch-Up", def: "After LPs hit their hurdle, GP gets 100% of profits until they've 'caught up' to their 20% share on all profits including the hurdle. Then the 80/20 split resumes.", ex: "100% GP catch-up is standard. 50% catch-up is more LP-friendly. Worth fighting about." },
  { id: 45, cat: "Returns & Fund Econ", term: "Clawback", def: "If the fund underperforms later, GPs have to return carry already paid. Keeps GPs honest on early wins that might not reflect final fund performance.", ex: "First deal is a home run, last three deals are zeros — clawback takes back the carry you already pocketed." },

  // M&A PROCESS
  { id: 46, cat: "M&A Process", term: "LOI", def: "Letter of intent. Mostly non-binding summary of key deal terms. Signals serious intent, triggers exclusivity, starts the diligence clock.", ex: "Warren James deal starts with an LOI — price range, structure, exclusivity period, timing to definitive." },
  { id: 47, cat: "M&A Process", term: "Term Sheet", def: "Similar to LOI but more detailed. Outlines price, structure, reps, timing, key conditions. Most terms non-binding, but exclusivity and confidentiality bind.", ex: "The TGLuxe term sheet is a recent example — exclusive production partnership, 10% equity, 4-year vesting." },
  { id: 48, cat: "M&A Process", term: "NDA", def: "Non-disclosure agreement. Signed before any real info gets shared. Standard in any M&A process.", ex: "First document in the Warren James data room conversation — NDA signed before the CIM goes out." },
  { id: 49, cat: "M&A Process", term: "CIM", def: "Confidential information memorandum. The 50–100 page pitch book bankers put together to market a business. Financials, management bios, growth story, the whole narrative.", ex: "The CIM is where sellers make their case — always read with skepticism, pressure-test everything." },
  { id: 50, cat: "M&A Process", term: "Teaser", def: "One-page anonymized summary sent to potential buyers before NDA. Gets you interested without revealing who the company is.", ex: "'Leading LA-based talent marketing agency, $50M revenue, $12M EBITDA, 28% growth' = a teaser." },
  { id: 51, cat: "M&A Process", term: "Data Room", def: "Virtual folder with every document a buyer needs to diligence the business. Contracts, financials, HR, legal, IT — everything. Managed via Intralinks, Datasite, Firmex.", ex: "Warren James data room will have every client MSA, every employment agreement, every financial file — you go through all of it." },
  { id: 52, cat: "M&A Process", term: "Due Diligence", def: "The deep inspection of the business before closing. Financial, legal, commercial, operational, tech, HR. Goal: find the skeletons before they become your skeletons.", ex: "You already ran a DD project on SFM — same playbook, larger scope for Warren James." },
  { id: 53, cat: "M&A Process", term: "Reps & Warranties", def: "Seller's statements about the business — financials are accurate, no undisclosed lawsuits, IP is clean. If they're wrong, buyer has recourse.", ex: "Standard reps fill 20 pages of a definitive agreement — and every one matters if something breaks post-close." },
  { id: 54, cat: "M&A Process", term: "Indemnification", def: "Seller's obligation to make buyer whole for breaches of reps & warranties. Usually capped and time-limited. Think of it as a warranty on the business.", ex: "Typical indem cap: 10–20% of purchase price, 12–24 month survival period." },
  { id: 55, cat: "M&A Process", term: "Escrow", def: "Portion of purchase price held by a third party at closing to cover potential indemnification claims. Typically 10% for 12–24 months.", ex: "Warren James deal closes at $200M → $20M into escrow for 18 months to backstop indem claims." },
  { id: 56, cat: "M&A Process", term: "Working Capital Adjustment", def: "Purchase price adjusts up/down based on whether working capital at closing is above or below a target. Prevents sellers from stripping out cash and inventory pre-close.", ex: "Sellers who let AR pile up and AP drag to manipulate closing WC — this is the mechanism that catches them." },
  { id: 57, cat: "M&A Process", term: "Closing Conditions", def: "What needs to happen for the deal to close. Regulatory approvals, third-party consents, no MAC, reps still accurate. Miss these and the deal dies.", ex: "If Warren James has a change-of-control clause with a major client, getting that consent is a closing condition." },
  { id: 58, cat: "M&A Process", term: "Definitive Agreement", def: "The binding contract. After LOI and diligence, this is the real deal. Sometimes called the Purchase Agreement or Merger Agreement.", ex: "Definitive gets drafted while diligence wraps — typically 60–80 pages for a mid-market agency deal." },
  { id: 59, cat: "M&A Process", term: "Break Fee", def: "If buyer walks for reasons outside permitted exits, they pay the seller X. Usually 3–5% of deal value. Keeps buyers honest.", ex: "$200M Warren James deal with a 3% break fee = $6M penalty if 21cv walks without cause." },

  // PE FUND STRUCTURE
  { id: 60, cat: "PE Fund Structure", term: "GP", def: "General partner. The PE firm itself — the ones who source deals, manage portfolio, and get carry. Typically invests 1–5% of the fund alongside LPs.", ex: "When you pitch PE for Warren James, you're pitching the GP — they're the decision-makers." },
  { id: 61, cat: "PE Fund Structure", term: "LP", def: "Limited partner. The capital providers — pension funds, endowments, family offices, sovereigns. Commit capital, wait 5–10 years, hopefully get returns.", ex: "The PE firm backing the Warren James deal raised their fund from LPs — those LPs indirectly own a piece of the deal." },
  { id: 62, cat: "PE Fund Structure", term: "Fund Vintage", def: "The year the fund started investing. 2021 vintages bought at peak prices. 2024 vintages got better entry. Vintage drives returns more than stock-picking does.", ex: "2026 vintage funds are buying cheap — better time to close a Warren James deal than 2021 would've been." },
  { id: 63, cat: "PE Fund Structure", term: "J-Curve", def: "PE fund returns start negative (fees + early losses before gains), then curve up as investments mature. LPs need patience — real returns show in years 4–7.", ex: "Year 2 of a new fund always looks bad on paper. The J-curve is just how the math works." },
  { id: 64, cat: "PE Fund Structure", term: "Dry Powder", def: "Committed but uninvested capital. GPs are under pressure to deploy it or return it. Globally sitting at record highs right now.", ex: "With $2T+ of dry powder globally, PE is hungry — decent time to be a seller or to bring them a platform thesis." },
  { id: 65, cat: "PE Fund Structure", term: "Platform Investment", def: "The initial, larger acquisition in a roll-up strategy. Sets up the infrastructure, then you bolt on smaller deals.", ex: "Warren James is your platform. Street Factory and future IP-attached businesses become bolt-ons. Classic 'buy-and-build.'" },
  { id: 66, cat: "PE Fund Structure", term: "Bolt-On", def: "Smaller acquisition tucked into an existing platform investment. Usually acquired at lower multiples, creating arbitrage on exit.", ex: "Buy a $5M EBITDA agency at 5x, fold it into the Warren James platform that trades at 10x — instant $25M value creation." },
  { id: 67, cat: "PE Fund Structure", term: "Add-On", def: "Same as bolt-on. Interchangeable terms.", ex: "Some firms say bolt-on, some say add-on — same thing." },
  { id: 68, cat: "PE Fund Structure", term: "Capital Call", def: "GP asks LPs to wire in committed capital when it's needed for a deal. LPs don't fund the full commitment upfront — it's drawn down over 4–5 years.", ex: "When the PE firm closes Warren James, that's when they call capital from their LPs." },
  { id: 69, cat: "PE Fund Structure", term: "Fund of Funds", def: "A fund that invests in other PE funds instead of companies directly. Extra fee layer. Used by smaller LPs who want diversified PE exposure without building 20 GP relationships.", ex: "A family office with $20M to allocate to PE might go FoF instead of direct fund commitments." },

  // CAP TABLE & EQUITY
  { id: 70, cat: "Cap Table", term: "Pre-Money Valuation", def: "What the company is worth before new money comes in. If you raise $10M at $40M pre, post-money is $50M and the new investor owns 20%.", ex: "21cv raising a round — the pre-money is what you're negotiating, because it determines dilution." },
  { id: 71, cat: "Cap Table", term: "Post-Money Valuation", def: "Pre-money + new investment. What the company is worth right after the round closes.", ex: "Pre $40M, round $10M, post $50M. New investor owns $10M/$50M = 20%." },
  { id: 72, cat: "Cap Table", term: "Fully Diluted", def: "Share count assuming all options, warrants, SAFEs, and convertibles have been exercised. Always negotiate on fully diluted, not outstanding.", ex: "The Challengers cap table with Aaron, Sam, San, and Street Factory performance grants — always model fully diluted." },
  { id: 73, cat: "Cap Table", term: "SAFE", def: "Simple agreement for future equity. YC's invention. Not debt, not equity — converts to shares at the next priced round. Standard for pre-seed/seed.", ex: "A $500K SAFE at $10M cap converts at the lower of $10M or the next round's pre-money." },
  { id: 74, cat: "Cap Table", term: "Convertible Note", def: "Debt that converts to equity at the next round, usually at a discount + valuation cap. Like a SAFE but with interest and a maturity date.", ex: "Less common now that SAFEs exist, but still used when investors want interest + maturity protection." },
  { id: 75, cat: "Cap Table", term: "Preferred Stock", def: "The stock PE/VC gets. Sits above common in the liquidation stack. Usually has 1x liquidation preference and anti-dilution protection.", ex: "A PE firm buying into 21cv would take preferred — they get paid before founders on any exit." },
  { id: 76, cat: "Cap Table", term: "Common Stock", def: "Founders' and employees' stock. Last in line if the company sells. Maximum upside but takes the hit first in a down scenario.", ex: "You, Paul, and the Challengers team hold common — you eat the loss before preferred investors do if things go sideways." },
  { id: 77, cat: "Cap Table", term: "Liquidation Preference", def: "Preferred holders get their money back before common gets anything. 1x = they get 1x their investment first. 2x = double their money first. Then the rest gets split.", ex: "1x non-participating preferred is founder-friendly standard. 2x participating is brutal — avoid giving it." },
  { id: 78, cat: "Cap Table", term: "Participation", def: "After the liquidation preference, participating preferred also shares in the remaining pool alongside common. Double dipping. Aggressive term — push back on this.", ex: "PE investor puts in $10M for 20% with 1x participating pref. Company sells for $50M → they get $10M back + 20% of the remaining $40M = $18M. Founders eat the gap." },
  { id: 79, cat: "Cap Table", term: "Anti-Dilution", def: "Protects investors if a future round prices lower than theirs. Weighted-average is standard. Full-ratchet is brutal — avoid giving it.", ex: "Full-ratchet anti-dilution means a small down round can massively dilute founders. Always push for broad-based weighted average." },
  { id: 80, cat: "Cap Table", term: "Pro-Rata Rights", def: "Right (not obligation) to participate in future rounds to maintain ownership %. Standard for early investors. Lets them double down on winners.", ex: "Super-pro-rata = right to buy more than your ownership %. Aggressive but some funds demand it." },
  { id: 81, cat: "Cap Table", term: "Option Pool", def: "Shares reserved for future employee equity grants. Typically 10–15%. Negotiate pre-money — a bigger pool pre-round dilutes founders, not new investors.", ex: "The 'option pool shuffle' — a VC demands you expand the pool before their money, silently dropping your pre-money." },
  { id: 82, cat: "Cap Table", term: "Vesting", def: "Equity earned over time, not granted all at once. Standard: 4 years with a 1-year cliff.", ex: "Sam Benfey's equity-vesting arrangement at Challengers is classic early-hire structure." },
  { id: 83, cat: "Cap Table", term: "Cliff", def: "The minimum time before any equity vests. 1-year cliff = leave before year 1, get nothing; stay past it, 25% vests immediately.", ex: "Every new equity grant at Challengers should have a 1-year cliff — no free equity for 10-month employees." },
  { id: 84, cat: "Cap Table", term: "Single-Trigger Acceleration", def: "Equity vests immediately on a change of control (acquisition). Founders love it, acquirers hate it because you might lose the team.", ex: "Single-trigger is a red flag for buyers — they're paying for a team, then losing them on day one." },
  { id: 85, cat: "Cap Table", term: "Double-Trigger Acceleration", def: "Equity accelerates only if there's a change of control AND you're terminated without cause. The balanced version — more common in M&A-friendly structures.", ex: "Most modern option agreements default to double-trigger. Protects employees without torching deals." },

  // ENTERTAINMENT FINANCE
  { id: 86, cat: "Entertainment", term: "IP Rights", def: "The bundle of rights to exploit a creative work — distribution, sequels, merchandise, adaptations, territories. In entertainment, the rights structure IS the business.", ex: "Punk Bunny's whole thesis depends on the IP rights structure with Green Day — what you can do, where, for how long." },
  { id: 87, cat: "Entertainment", term: "Windowing", def: "Releasing content sequentially through channels (theatrical → premium VOD → streaming → TV) to maximize total revenue per window.", ex: "Nimrods documentary playbook — theatrical moment first, then digital/streaming, each window extracting value before the next." },
  { id: 88, cat: "Entertainment", term: "Slate Financing", def: "Investor funds a portfolio of films/shows instead of one project, spreading risk. Used by studios to lay off production risk onto outside capital.", ex: "If Dylan Redford and Harrison Fishman's studio has a slate in progress, slate financing is the capital structure." },
  { id: 89, cat: "Entertainment", term: "Minimum Guarantee", def: "Upfront payment to a rights holder against future revenue. If the project underperforms, they keep the MG. If it overperforms, they get MG + overages.", ex: "The Eva Longoria x 7-Eleven deal structure likely has elements of MG — she gets paid regardless of Slurpee sales performance." },
  { id: 90, cat: "Entertainment", term: "Residuals", def: "Ongoing payments to talent every time content re-airs or streams. Union-mandated (SAG, DGA, WGA). A real line item when you own catalog.", ex: "Catalog valuations always model residuals as ongoing cost — they eat into the waterfall forever." },
  { id: 91, cat: "Entertainment", term: "Back-End", def: "Talent's share of profits after the studio recoups. Net points = after expenses (often worth nothing). Gross points = off top revenue (way more valuable).", ex: "Hollywood accounting is famous for making net points worthless — always negotiate gross if you have the leverage." },
  { id: 92, cat: "Entertainment", term: "Participation", def: "Same as back-end. Talent's contingent comp tied to performance of the project. Structured as gross or net points.", ex: "The Green Day participation structure on Nimrods is the difference between a good deal and a great one." },
  { id: 93, cat: "Entertainment", term: "Catalog", def: "A company's library of existing IP. For music: masters and publishing. For film/TV: existing titles. Predictable cash flow, usually 3–7x annual revenue at acquisition.", ex: "Every PE firm in media is hunting catalog — Hipgnosis, Concord, Primary Wave all running the playbook." },
  { id: 94, cat: "Entertainment", term: "Library Value", def: "What the catalog is worth. Valued via DCF on projected catalog revenue or multiple of annual revenue. Decay curves matter — newer content decays faster than evergreen IP.", ex: "A Miles Davis catalog holds value forever. A 2019 reality TV show catalog decays fast." },
  { id: 95, cat: "Entertainment", term: "Name/Image/Likeness", def: "The bundle of rights to use a person's identity commercially. The underlying asset in any talent deal.", ex: "Eva Longoria x 7-Eleven is a NIL licensing deal — 7-Eleven pays for the right to use her identity to move Slurpees." },
  { id: 96, cat: "Entertainment", term: "Overages", def: "Revenue above the minimum guarantee threshold that gets shared with the rights holder. Kicks in when a project overperforms.", ex: "If the MG is $500K and the project generates $2M, overages kick in on the $1.5M above MG." },
  { id: 97, cat: "Entertainment", term: "Master Recording", def: "The actual recorded version of a song. Owned by the label traditionally. Separate from publishing (the composition).", ex: "Taylor Swift re-recording her masters is the masters-vs-publishing split made famous." },

  // FINANCIAL METRICS
  { id: 98, cat: "Financial Metrics", term: "EBITDA", def: "Earnings before interest, taxes, D&A. Proxy for operating cash flow. The multiple everyone negotiates on in M&A.", ex: "Every Warren James conversation starts and ends with EBITDA — it's the denominator of the multiple." },
  { id: 99, cat: "Financial Metrics", term: "Adjusted EBITDA", def: "EBITDA + one-time items added back (founder salary normalizations, legal settlements, deal costs, owner perks). This is where sellers play games — scrutinize every adjustment.", ex: "Seller shows $10M adjusted EBITDA with $4M of addbacks. You buy the first $2M, push back on the rest. Always." },
  { id: 100, cat: "Financial Metrics", term: "Run-Rate", def: "Annualizing recent performance. If Q4 EBITDA was $2M, run-rate EBITDA is $8M. Useful for fast-growing businesses, dangerous when someone's smoothing a one-off.", ex: "Sellers love run-rate when the business is accelerating. Buyers should demand TTM." },
  { id: 101, cat: "Financial Metrics", term: "TTM / LTM", def: "Trailing/Last Twelve Months. The rolling 12-month window ending at the most recent quarter. More current than fiscal year, less gameable than run-rate.", ex: "Warren James TTM EBITDA through Q1 2026 is the cleanest number for negotiating the multiple." },
  { id: 102, cat: "Financial Metrics", term: "ARR", def: "Annual recurring revenue. Contractual, recurring, predictable. SaaS gold standard. Monthly subs × 12. Exclude one-time, professional services.", ex: "An agency has retainer ARR (recurring) and project revenue (one-time) — massively different multiples on each." },
  { id: 103, cat: "Financial Metrics", term: "MRR", def: "Monthly recurring revenue. ARR / 12. Tracks subscription business more granularly.", ex: "Punk Bunny's subscription coffee program tracks as MRR — each new subscriber adds to the monthly number." },
  { id: 104, cat: "Financial Metrics", term: "NRR", def: "Net revenue retention. Existing customer revenue this year / same cohort last year, including expansions and churn. >100% = existing base growing even without new customers. Best-in-class SaaS: 120%+.", ex: "Any business claiming 120%+ NRR has the holy grail — growth from existing customers alone." },
  { id: 105, cat: "Financial Metrics", term: "Gross Margin", def: "(Revenue − COGS) / Revenue. How much of each revenue dollar is left after direct costs. SaaS: 75–85%. Agencies: 30–50%. CPG: 20–50%.", ex: "Punk Bunny bagged coffee gross margins are the core constraint on scaling — every %age point matters at retail scale." },
  { id: 106, cat: "Financial Metrics", term: "Contribution Margin", def: "Revenue minus variable costs, per unit or per customer. Tells you whether incremental business is profitable before fixed costs.", ex: "Punk Bunny per-bag contribution margin matters more than blended gross margin for scaling decisions — it tells you if the next bag is profitable." },
  { id: 107, cat: "Financial Metrics", term: "CAC", def: "Customer acquisition cost. Total sales & marketing spend / new customers acquired. Half the LTV:CAC ratio.", ex: "The CAC on a Target shelf placement isn't marketing spend — it's the slotting fees, free fills, and trade promo you burn." },
  { id: 108, cat: "Financial Metrics", term: "LTV", def: "Lifetime value of a customer. Gross profit per customer × avg lifespan. LTV:CAC > 3 is healthy, >5 is great.", ex: "Punk Bunny subscription LTV is the anchor of the D2C economics — if it's < 3x CAC, the model doesn't work at scale." },
  { id: 109, cat: "Financial Metrics", term: "Burn Rate", def: "Monthly cash out − cash in. How fast you're lighting money on fire. Paired with runway.", ex: "If Challengers burns $200K/month and has $3M in the bank, runway is 15 months — time to profit or time to raise." },
  { id: 110, cat: "Financial Metrics", term: "Runway", def: "Cash / burn rate. How many months until you run out. The number that actually matters for startups.", ex: "Every EoW update with Paul should probably reference runway. It's the only metric that matters if you're burning." },
  { id: 111, cat: "Financial Metrics", term: "Free Cash Flow", def: "Cash from operations − capex. What's actually available to shareholders and debt holders. The truest measure of business performance.", ex: "An LBO lives and dies on free cash flow — that's what services the debt, not EBITDA." },
];

const CATEGORIES = ["All", "Valuation", "LBO & Structure", "Returns & Fund Econ", "M&A Process", "PE Fund Structure", "Cap Table", "Entertainment", "Financial Metrics"];

const LEITNER_INTERVALS = [0, 1, 3, 7, 14, 30]; // days

const STORAGE_KEY = "deal_flashcards_progress_v1";

const defaultProgress = (id) => ({ id, bucket: 0, dueAt: Date.now(), seen: 0, correct: 0 });

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to load progress", e);
  }
  return {};
}

function saveProgressToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save progress", e);
  }
}

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [mode, setMode] = useState("home");
  const [filter, setFilter] = useState("All");
  const [sessionQueue, setSessionQueue] = useState([]);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ again: 0, good: 0, easy: 0 });

  const saveProgress = (next) => {
    setProgress(next);
    saveProgressToStorage(next);
  };

  const now = Date.now();

  const cardProgress = (id) => progress[id] || defaultProgress(id);

  const filteredCards = useMemo(() => {
    return filter === "All" ? CARDS : CARDS.filter(c => c.cat === filter);
  }, [filter]);

  const stats = useMemo(() => {
    const _new = [];
    const due = [];
    const learning = [];
    const mastered = [];
    filteredCards.forEach(c => {
      const p = cardProgress(c.id);
      if (p.seen === 0) _new.push(c);
      else if (p.bucket >= 5) mastered.push(c);
      else if (p.dueAt <= now) due.push(c);
      else learning.push(c);
    });
    return { new: _new, due, learning, mastered, total: filteredCards.length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, filter, filteredCards]);

  const startSession = () => {
    const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
    const dueQueue = shuffle(stats.due);
    const newQueue = shuffle(stats.new);
    const queue = [...dueQueue, ...newQueue].slice(0, 20);
    if (queue.length === 0) {
      const any = shuffle(filteredCards).slice(0, 10);
      if (any.length === 0) return;
      setSessionQueue(any);
    } else {
      setSessionQueue(queue);
    }
    setSessionIdx(0);
    setFlipped(false);
    setSessionStats({ again: 0, good: 0, easy: 0 });
    setMode("study");
  };

  const rateCard = (rating) => {
    const card = sessionQueue[sessionIdx];
    const p = cardProgress(card.id);
    let newBucket = p.bucket;
    let correct = p.correct;
    if (rating === "again") {
      newBucket = 0;
    } else if (rating === "good") {
      newBucket = Math.min(5, p.bucket + 1);
      correct += 1;
    } else if (rating === "easy") {
      newBucket = Math.min(5, p.bucket + 2);
      correct += 1;
    }
    const intervalDays = LEITNER_INTERVALS[Math.min(LEITNER_INTERVALS.length - 1, newBucket)];
    const dueAt = Date.now() + intervalDays * 86400000;
    const next = {
      ...progress,
      [card.id]: { id: card.id, bucket: newBucket, dueAt, seen: p.seen + 1, correct }
    };
    saveProgress(next);
    setSessionStats(s => ({ ...s, [rating]: s[rating] + 1 }));

    if (rating === "again") {
      setSessionQueue(q => [...q, card]);
    }

    if (sessionIdx + 1 >= sessionQueue.length && rating !== "again") {
      setMode("done");
    } else {
      setSessionIdx(i => i + 1);
      setFlipped(false);
    }
  };

  const resetProgress = () => {
    if (!window.confirm("Reset all progress? This cannot be undone.")) return;
    saveProgress({});
  };

  return (
    <>
      <style>{`
        ${FONT_IMPORT}
        .dfc-root {
          --ink: #1A1613;
          --ink-soft: #3E362F;
          --ink-muted: #6B5F52;
          --cream: #F1EBDD;
          --cream-soft: #E8DFC9;
          --paper: #FBF7EC;
          --oxblood: #7A2030;
          --oxblood-soft: #A34558;
          --gold: #B8893C;
          font-family: 'Fraunces', Georgia, serif;
          color: var(--ink);
          background: var(--cream);
          min-height: 100vh;
          padding: 32px 20px 80px;
        }
        .dfc-container { max-width: 860px; margin: 0 auto; }
        .dfc-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--ink);
          margin-bottom: 36px;
        }
        .dfc-wordmark {
          font-family: 'Fraunces', serif;
          font-variation-settings: 'opsz' 144;
          font-weight: 500;
          font-style: italic;
          font-size: 34px;
          line-height: 1;
          letter-spacing: -0.02em;
          color: var(--ink);
        }
        .dfc-wordmark .dfc-amp { color: var(--oxblood); font-style: normal; font-weight: 400; }
        .dfc-subtitle {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          margin-top: 4px;
        }
        .dfc-issue-meta {
          text-align: right;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
        }
        .dfc-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
          border: 1px solid var(--ink);
          margin-bottom: 36px;
          background: var(--paper);
        }
        .dfc-stat-cell {
          padding: 20px 18px;
          border-right: 1px solid var(--ink);
        }
        .dfc-stat-cell:last-child { border-right: none; }
        .dfc-stat-label {
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--ink-muted);
          margin-bottom: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 500;
        }
        .dfc-stat-value {
          font-size: 38px;
          line-height: 1;
          font-weight: 400;
          font-variation-settings: 'opsz' 144;
        }
        .dfc-stat-value.accent { color: var(--oxblood); }
        .dfc-section-title {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--ink-muted);
          margin-bottom: 14px;
          padding-bottom: 8px;
          border-bottom: 1px solid var(--ink);
          font-family: 'JetBrains Mono', monospace;
          font-weight: 500;
        }
        .dfc-filter-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 36px;
        }
        .dfc-filter {
          border: 1px solid var(--ink);
          background: transparent;
          padding: 8px 14px;
          cursor: pointer;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--ink);
          transition: all 0.15s ease;
        }
        .dfc-filter:hover { background: var(--ink); color: var(--cream); }
        .dfc-filter.active { background: var(--ink); color: var(--cream); }
        .dfc-cta-row {
          display: flex;
          gap: 16px;
          align-items: center;
          margin-bottom: 40px;
          flex-wrap: wrap;
        }
        .dfc-cta {
          background: var(--ink);
          color: var(--cream);
          border: none;
          padding: 18px 32px;
          font-family: 'Fraunces', serif;
          font-style: italic;
          font-size: 22px;
          font-weight: 400;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .dfc-cta:hover { background: var(--oxblood); }
        .dfc-cta:disabled { opacity: 0.4; cursor: not-allowed; }
        .dfc-cta-count {
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          color: var(--ink-muted);
          letter-spacing: 0.04em;
        }
        .dfc-link-btn {
          background: none;
          border: none;
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--ink-muted);
          cursor: pointer;
          padding: 4px 8px;
          text-decoration: underline;
          text-decoration-color: var(--ink-muted);
          text-underline-offset: 3px;
        }
        .dfc-link-btn:hover { color: var(--oxblood); text-decoration-color: var(--oxblood); }
        .dfc-card-list {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
          border: 1px solid var(--ink);
        }
        .dfc-card-list-item {
          padding: 14px 18px;
          border-right: 1px solid var(--ink);
          border-bottom: 1px solid var(--ink);
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
        }
        .dfc-card-list-item:nth-child(2n) { border-right: none; }
        .dfc-card-list-item-term {
          font-size: 16px;
          font-weight: 500;
        }
        .dfc-card-list-item-meta {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--ink-muted);
          white-space: nowrap;
          font-weight: 500;
        }
        .dfc-bucket-0 { color: var(--ink-muted); }
        .dfc-bucket-1, .dfc-bucket-2 { color: var(--oxblood); }
        .dfc-bucket-3, .dfc-bucket-4 { color: var(--gold); }
        .dfc-bucket-5 { color: #2D5A3D; }
        .dfc-study {
          max-width: 680px;
          margin: 0 auto;
        }
        .dfc-study-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--ink);
          margin-bottom: 36px;
        }
        .dfc-back-btn {
          background: none;
          border: none;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--ink);
          cursor: pointer;
          padding: 0;
          font-weight: 500;
        }
        .dfc-progress-meta {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          color: var(--ink-muted);
          letter-spacing: 0.08em;
          font-weight: 500;
        }
        .dfc-card {
          background: var(--paper);
          border: 1px solid var(--ink);
          min-height: 420px;
          padding: 44px 44px 36px;
          position: relative;
          cursor: pointer;
          user-select: none;
          transition: background 0.2s ease;
        }
        .dfc-card:hover { background: #FEFAEF; }
        .dfc-card-cat {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--oxblood);
          margin-bottom: 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 500;
        }
        .dfc-card-cat-num { color: var(--ink-muted); }
        .dfc-card-term {
          font-family: 'Fraunces', serif;
          font-variation-settings: 'opsz' 144;
          font-size: 56px;
          line-height: 1.05;
          font-weight: 400;
          letter-spacing: -0.02em;
          color: var(--ink);
          margin-bottom: 8px;
        }
        .dfc-card-tap-hint {
          position: absolute;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--ink-muted);
          opacity: 0.7;
          font-weight: 500;
        }
        .dfc-card-back-content {
          animation: dfc-fade 0.3s ease;
        }
        @keyframes dfc-fade {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .dfc-card-back-term {
          font-size: 22px;
          font-weight: 500;
          margin-bottom: 24px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--ink);
          font-variation-settings: 'opsz' 144;
          letter-spacing: -0.01em;
        }
        .dfc-card-back-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--ink-muted);
          margin-bottom: 8px;
          font-weight: 500;
        }
        .dfc-card-back-def {
          font-size: 19px;
          line-height: 1.45;
          font-weight: 400;
          color: var(--ink);
          margin-bottom: 28px;
          letter-spacing: -0.005em;
        }
        .dfc-card-back-ex {
          font-size: 16px;
          line-height: 1.55;
          font-style: italic;
          color: var(--ink-soft);
          font-variation-settings: 'opsz' 14;
        }
        .dfc-rate-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0;
          margin-top: 28px;
          border: 1px solid var(--ink);
        }
        .dfc-rate-btn {
          padding: 22px 18px;
          background: var(--paper);
          border: none;
          border-right: 1px solid var(--ink);
          cursor: pointer;
          font-family: 'Fraunces', serif;
          transition: all 0.15s ease;
        }
        .dfc-rate-btn:last-child { border-right: none; }
        .dfc-rate-btn:hover { background: var(--ink); color: var(--cream); }
        .dfc-rate-btn:hover .dfc-rate-sub { color: var(--cream-soft); }
        .dfc-rate-label {
          font-size: 20px;
          font-style: italic;
          font-weight: 400;
          font-variation-settings: 'opsz' 144;
          display: block;
          margin-bottom: 4px;
        }
        .dfc-rate-sub {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--ink-muted);
          font-style: normal;
          font-weight: 500;
        }
        .dfc-rate-again .dfc-rate-label { color: var(--oxblood); }
        .dfc-rate-again:hover { background: var(--oxblood); color: var(--cream); }
        .dfc-rate-again:hover .dfc-rate-label { color: var(--cream); }
        .dfc-done {
          text-align: center;
          padding: 80px 20px;
        }
        .dfc-done-title {
          font-size: 64px;
          font-style: italic;
          font-weight: 400;
          line-height: 1;
          margin-bottom: 8px;
          color: var(--ink);
          font-variation-settings: 'opsz' 144;
        }
        .dfc-done-subtitle {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--ink-muted);
          margin-bottom: 48px;
          font-weight: 500;
        }
        .dfc-done-stats {
          display: inline-grid;
          grid-template-columns: repeat(3, auto);
          gap: 32px;
          border-top: 1px solid var(--ink);
          border-bottom: 1px solid var(--ink);
          padding: 24px 48px;
          margin-bottom: 48px;
        }
        .dfc-done-stat-val {
          font-size: 42px;
          font-weight: 400;
          line-height: 1;
          margin-bottom: 4px;
          font-variation-settings: 'opsz' 144;
        }
        .dfc-done-stat-val.again { color: var(--oxblood); }
        .dfc-done-stat-val.easy { color: #2D5A3D; }
        .dfc-done-stat-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--ink-muted);
          font-weight: 500;
        }
        @media (max-width: 640px) {
          .dfc-root { padding: 20px 16px 60px; }
          .dfc-stats-grid { grid-template-columns: repeat(2, 1fr); }
          .dfc-stat-cell { border-bottom: 1px solid var(--ink); }
          .dfc-stat-cell:nth-child(2n) { border-right: none; }
          .dfc-stat-cell:nth-last-child(-n+2) { border-bottom: none; }
          .dfc-card-list { grid-template-columns: 1fr; }
          .dfc-card-list-item { border-right: none; }
          .dfc-card-term { font-size: 40px; }
          .dfc-card { padding: 32px 24px; min-height: 360px; }
          .dfc-card-back-def { font-size: 17px; }
          .dfc-card-back-ex { font-size: 15px; }
          .dfc-wordmark { font-size: 26px; }
          .dfc-done-title { font-size: 48px; }
          .dfc-done-stats { gap: 20px; padding: 18px 24px; }
          .dfc-done-stat-val { font-size: 32px; }
          .dfc-stat-value { font-size: 30px; }
          .dfc-cta { font-size: 18px; padding: 14px 22px; }
        }
      `}</style>

      <div className="dfc-root">
        <div className="dfc-container">
          {mode === "home" && (
            <>
              <div className="dfc-header">
                <div>
                  <div className="dfc-wordmark">Deal <span className="dfc-amp">&</span> Structure</div>
                  <div className="dfc-subtitle">A flashcard companion · PE · M&A · Cap Tables · IP</div>
                </div>
                <div className="dfc-issue-meta">
                  <div>Vol. 01</div>
                  <div style={{ marginTop: 3 }}>{CARDS.length} Concepts</div>
                </div>
              </div>

              <div className="dfc-stats-grid">
                <div className="dfc-stat-cell">
                  <div className="dfc-stat-label">Due</div>
                  <div className="dfc-stat-value accent">{stats.due.length}</div>
                </div>
                <div className="dfc-stat-cell">
                  <div className="dfc-stat-label">New</div>
                  <div className="dfc-stat-value">{stats.new.length}</div>
                </div>
                <div className="dfc-stat-cell">
                  <div className="dfc-stat-label">Learning</div>
                  <div className="dfc-stat-value">{stats.learning.length}</div>
                </div>
                <div className="dfc-stat-cell">
                  <div className="dfc-stat-label">Mastered</div>
                  <div className="dfc-stat-value">{stats.mastered.length}</div>
                </div>
              </div>

              <div className="dfc-section-title">Filter by Category</div>
              <div className="dfc-filter-row">
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    className={`dfc-filter ${filter === c ? "active" : ""}`}
                    onClick={() => setFilter(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="dfc-cta-row">
                <button
                  className="dfc-cta"
                  onClick={startSession}
                  disabled={filteredCards.length === 0}
                >
                  {stats.due.length + stats.new.length > 0 ? "Start studying →" : "Review anyway →"}
                </button>
                <div className="dfc-cta-count">
                  {stats.due.length + stats.new.length > 0
                    ? `${Math.min(20, stats.due.length + stats.new.length)} cards queued`
                    : "Nothing due — sample 10 cards"}
                </div>
                <div style={{ marginLeft: "auto" }}>
                  <button className="dfc-link-btn" onClick={resetProgress}>Reset Progress</button>
                </div>
              </div>

              <div className="dfc-section-title">Card Index · {filter}</div>
              <div className="dfc-card-list">
                {filteredCards.map(c => {
                  const p = cardProgress(c.id);
                  const isDue = p.dueAt <= now && p.seen > 0;
                  const label = p.seen === 0 ? "NEW" :
                    p.bucket >= 5 ? "MASTERED" :
                    isDue ? "DUE" :
                    `BUCKET ${p.bucket}`;
                  return (
                    <div className="dfc-card-list-item" key={c.id}>
                      <span className="dfc-card-list-item-term">{c.term}</span>
                      <span className={`dfc-card-list-item-meta dfc-bucket-${p.bucket}`}>{label}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {mode === "study" && sessionQueue[sessionIdx] && (
            <div className="dfc-study">
              <div className="dfc-study-header">
                <button className="dfc-back-btn" onClick={() => setMode("home")}>← Exit Session</button>
                <div className="dfc-progress-meta">
                  Card {sessionIdx + 1} / {sessionQueue.length}
                </div>
              </div>

              <div className="dfc-card" onClick={() => !flipped && setFlipped(true)}>
                <div className="dfc-card-cat">
                  <span>{sessionQueue[sessionIdx].cat}</span>
                  <span className="dfc-card-cat-num">№ {String(sessionQueue[sessionIdx].id).padStart(3, '0')}</span>
                </div>

                {!flipped ? (
                  <>
                    <div className="dfc-card-term">{sessionQueue[sessionIdx].term}</div>
                    <div className="dfc-card-tap-hint">Tap to reveal</div>
                  </>
                ) : (
                  <div className="dfc-card-back-content">
                    <div className="dfc-card-back-term">{sessionQueue[sessionIdx].term}</div>
                    <div className="dfc-card-back-label">Definition</div>
                    <div className="dfc-card-back-def">{sessionQueue[sessionIdx].def}</div>
                    <div className="dfc-card-back-label">Example</div>
                    <div className="dfc-card-back-ex">{sessionQueue[sessionIdx].ex}</div>
                  </div>
                )}
              </div>

              {flipped && (
                <div className="dfc-rate-row">
                  <button className="dfc-rate-btn dfc-rate-again" onClick={() => rateCard("again")}>
                    <span className="dfc-rate-label">Again</span>
                    <span className="dfc-rate-sub">&lt; 1 day</span>
                  </button>
                  <button className="dfc-rate-btn" onClick={() => rateCard("good")}>
                    <span className="dfc-rate-label">Good</span>
                    <span className="dfc-rate-sub">
                      {LEITNER_INTERVALS[Math.min(5, cardProgress(sessionQueue[sessionIdx].id).bucket + 1)]}d
                    </span>
                  </button>
                  <button className="dfc-rate-btn" onClick={() => rateCard("easy")}>
                    <span className="dfc-rate-label">Easy</span>
                    <span className="dfc-rate-sub">
                      {LEITNER_INTERVALS[Math.min(5, cardProgress(sessionQueue[sessionIdx].id).bucket + 2)]}d
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === "done" && (
            <div className="dfc-study">
              <div className="dfc-study-header">
                <button className="dfc-back-btn" onClick={() => setMode("home")}>← Home</button>
                <div className="dfc-progress-meta">Session Complete</div>
              </div>

              <div className="dfc-done">
                <div className="dfc-done-title">Done.</div>
                <div className="dfc-done-subtitle">Session logged · Progress saved</div>

                <div className="dfc-done-stats">
                  <div>
                    <div className="dfc-done-stat-val again">{sessionStats.again}</div>
                    <div className="dfc-done-stat-label">Again</div>
                  </div>
                  <div>
                    <div className="dfc-done-stat-val">{sessionStats.good}</div>
                    <div className="dfc-done-stat-label">Good</div>
                  </div>
                  <div>
                    <div className="dfc-done-stat-val easy">{sessionStats.easy}</div>
                    <div className="dfc-done-stat-label">Easy</div>
                  </div>
                </div>

                <button className="dfc-cta" onClick={() => setMode("home")}>
                  Back to index →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
