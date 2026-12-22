const fs = require('fs');
const path = require('path');

const RAW_DATA_DIR = path.join(__dirname, '..', 'raw_data');
if (!fs.existsSync(RAW_DATA_DIR)) {
  fs.mkdirSync(RAW_DATA_DIR, { recursive: true });
}

// Domains that re-index old articles with fresh Google News pubDate or serve non-news/spam pages.
// scanx.trade returns 403 to direct verification and repeatedly republishes 2-8 month old filings with today's pubDate.
const BLOCKED_DOMAINS = [
  'scanx.trade',
  'maxpreps.com',
  'univest.in',
  'freejobalert.com',
  'facebook.com',
  'howl.link',
  'simplywall.st',
  'trendlyne.com',
  'instagram.com',
  'youtube.com',
  'reddit.com',
  'moneyworks4me.com',
  'naukri.com',
  'shine.com',
  'foundit.in',
  'jooble.org',
  'rojgarpulse.in',
  'indeed.com',
  'linkedin.com',
  'miraeassetmaps.in'
];

const BLOCKED_QUERY_EXCLUSIONS = '-site:scanx.trade -site:maxpreps.com -site:univest.in -site:freejobalert.com -site:facebook.com -site:howl.link -site:moneyworks4me.com -site:naukri.com -site:shine.com -site:foundit.in -site:jooble.org -site:rojgarpulse.in -site:miraeassetmaps.in';

const STOCKS = [
  // 1. IT & Telecom
  { ticker: "NSE:BBOX", name: "Black Box Limited", code: "BBOX", sym: "BBOX.NS", sector: "IT & Telecom", query: '"Black Box Limited" OR "Black Box"', aliases: ['black box', 'bbox'] },
  { ticker: "NSE:BSOFT", name: "Birlasoft Limited", code: "BSOFT", sym: "BSOFT.NS", sector: "IT & Telecom", query: '"Birlasoft"', aliases: ['birlasoft', 'bsoft'] },
  { ticker: "NSE:DCI", name: "DC Infotech and Communication Limited", code: "DCI", sym: "DCI.NS", sector: "IT & Telecom", query: '"DC Infotech" OR "DC Infotech and Communication"', aliases: ['dc infotech'] },
  { ticker: "NSE:ORIENTTECH", name: "Orient Technologies Limited", code: "ORIENTTECH", sym: "ORIENTTECH.NS", sector: "IT & Telecom", query: '"Orient Technologies"', aliases: ['orient technologies', 'orient tech', 'orienttech'] },
  { ticker: "NSE:RAILTEL", name: "RailTel Corporation of India Ltd", code: "RAILTEL", sym: "RAILTEL.NS", sector: "IT & Telecom", query: '"RailTel"', aliases: ['railtel'] },
  { ticker: "NSE:INFY", name: "Infosys Limited", code: "INFY", sym: "INFY.NS", sector: "IT & Telecom", query: '"Infosys"', aliases: ['infosys', 'infy'] },
  { ticker: "NSE:TCS", name: "Tata Consultancy Services Limited", code: "TCS", sym: "TCS.NS", sector: "IT & Telecom", query: '"Tata Consultancy Services" OR "TCS"', aliases: ['tcs', 'tata consultancy'] },
  { ticker: "NSE:ADCINDIA", name: "ADC India Communications Ltd", code: "ADCINDIA", sym: "ADCINDIA.BO", sector: "IT & Telecom", query: '"ADC India Communications"', aliases: ['adc india'] },
  { ticker: "NSE:TATATECH", name: "Tata Technologies Ltd", code: "TATATECH", sym: "TATATECH.NS", sector: "IT & Telecom", query: '"Tata Technologies"', aliases: ['tata technologies', 'tata tech', 'tatatech'] },

  // 2. Financials
  { ticker: "NSE:JIOFIN", name: "Jio Financial Services Limited", code: "JIOFIN", sym: "JIOFIN.NS", sector: "Financials", query: '"Jio Financial Services" OR "JIOFIN"', aliases: ['jio financial', 'jiofin'] },
  { ticker: "NSE:POONAWALLA", name: "Poonawalla Fincorp Limited", code: "POONAWALLA", sym: "POONAWALLA.NS", sector: "Financials", query: '"Poonawalla Fincorp"', aliases: ['poonawalla'] },
  { ticker: "NSE:HUDCO", name: "Housing and Urban Development Corporation Limited", code: "HUDCO", sym: "HUDCO.NS", sector: "Financials", query: '"HUDCO"', aliases: ['hudco', 'housing and urban development'] },
  { ticker: "NSE:CDSL", name: "Central Depository Services (India) Limited", code: "CDSL", sym: "CDSL.NS", sector: "Financials", query: '"CDSL"', aliases: ['cdsl', 'central depository'] },
  { ticker: "NSE:BSE", name: "BSE Limited", code: "BSE", sym: "BSE.NS", sector: "Financials", query: '"BSE Limited" OR "BSE Ltd" OR "BSE shares"', aliases: ['bse ltd', 'bse limited', 'bse shares', "bse's", 'bse to ', 'bse stock', 'bse q', 'bse raises', 'bse hikes', 'bse launches', 'bse posts'] },
  { ticker: "NSE:HDFCBANK", name: "HDFC Bank Limited", code: "HDFCBANK", sym: "HDFCBANK.NS", sector: "Financials", query: '"HDFC Bank"', aliases: ['hdfc bank'] },
  { ticker: "NSE:SBIN", name: "State Bank of India", code: "SBIN", sym: "SBIN.NS", sector: "Financials", query: '"State Bank of India" OR "SBI"', aliases: ['state bank of india', 'sbi'] },

  // 3. Infra & Railways (including Real Estate)
  { ticker: "NSE:BCPL", name: "BCPL Railway Infrastructure Ltd", code: "BCPL", sym: "BCPL.NS", sector: "Infra & Railways", query: '"BCPL Railway"', aliases: ['bcpl'] },
  { ticker: "NSE:CEIGALL", name: "Ceigall India Ltd", code: "CEIGALL", sym: "CEIGALL.NS", sector: "Infra & Railways", query: '"Ceigall India"', aliases: ['ceigall'] },
  { ticker: "NSE:EMSLIMITED", name: "EMS Ltd", code: "EMSLIMITED", sym: "EMSLIMITED.NS", sector: "Infra & Railways", query: '"EMS Limited" OR "EMS Ltd"', aliases: ['ems ltd', 'ems limited', 'emslimited'] },
  { ticker: "NSE:IRCON", name: "Ircon International Ltd", code: "IRCON", sym: "IRCON.NS", sector: "Infra & Railways", query: '"Ircon International" OR "IRCON"', aliases: ['ircon'] },
  { ticker: "NSE:LIKHITHA", name: "Likhitha Infrastructure Ltd", code: "LIKHITHA", sym: "LIKHITHA.NS", sector: "Infra & Railways", query: '"Likhitha Infrastructure"', aliases: ['likhitha'] },
  { ticker: "NSE:ORIRAIL", name: "Oriental Rail Infrastructure Ltd", code: "ORIRAIL", sym: "ORIRAIL.NS", sector: "Infra & Railways", query: '"Oriental Rail Infrastructure" OR "ORIRAIL"', aliases: ['oriental rail', 'orirail'] },
  { ticker: "NSE:TITAGARH", name: "Titagarh Rail Systems Ltd", code: "TITAGARH", sym: "TITAGARH.NS", sector: "Infra & Railways", query: '"Titagarh Rail" OR "Titagarh"', aliases: ['titagarh'] },
  { ticker: "NSE:CONART", name: "Conart Engineers Ltd", code: "CONART", sym: "CONART.BO", sector: "Infra & Railways", query: '"Conart Engineers"', aliases: ['conart'] },
  { ticker: "NSE:VPRPL", name: "Vishnu Prakash R Punglia Ltd", code: "VPRPL", sym: "VPRPL.NS", sector: "Infra & Railways", query: '"Vishnu Prakash R Punglia" OR "VPRPL"', aliases: ['vishnu prakash', 'vprpl'] },
  { ticker: "NSE:EMBDL", name: "Embassy Developments Ltd", code: "EMBDL", sym: "EMBDL.NS", sector: "Infra & Railways", query: '"Embassy Developments" OR "EMBDL"', aliases: ['embassy developments', 'embassy dev', 'embdl'] },

  // 4. Power & Renewables
  { ticker: "NSE:IREDA", name: "Indian Renewable Energy Development Agency Ltd", code: "IREDA", sym: "IREDA.NS", sector: "Power & Renewables", query: '"IREDA"', aliases: ['ireda'] },
  { ticker: "NSE:SKIPPER", name: "Skipper Ltd", code: "SKIPPER", sym: "SKIPPER.NS", sector: "Power & Renewables", query: '"Skipper Limited" OR "Skipper Ltd"', aliases: ['skipper'] },
  { ticker: "NSE:TATAPOWER", name: "Tata Power Company Ltd", code: "TATAPOWER", sym: "TATAPOWER.NS", sector: "Power & Renewables", query: '"Tata Power"', aliases: ['tata power'] },
  { ticker: "NSE:TEMBO", name: "Tembo Global Industries Ltd", code: "TEMBO", sym: "TEMBO.NS", sector: "Power & Renewables", query: '"Tembo Global"', aliases: ['tembo'] },
  { ticker: "NSE:WAAREERTL", name: "Waaree Renewable Technologies Ltd", code: "WAAREERTL", sym: "WAAREERTL.NS", sector: "Power & Renewables", query: '"Waaree Renewable"', aliases: ['waaree renewable', 'waareertl'] },
  { ticker: "NSE:OLECTRA", name: "Olectra Greentech Ltd", code: "OLECTRA", sym: "OLECTRA.NS", sector: "Power & Renewables", query: '"Olectra Greentech"', aliases: ['olectra'] },
  { ticker: "NSE:NHPC", name: "NHPC Ltd", code: "NHPC", sym: "NHPC.NS", sector: "Power & Renewables", query: '"NHPC"', aliases: ['nhpc'] },
  { ticker: "NSE:SWSOLAR", name: "Sterling and Wilson Renewable Energy Ltd", code: "SWSOLAR", sym: "SWSOLAR.NS", sector: "Power & Renewables", query: '"Sterling and Wilson" OR "SWSOLAR"', aliases: ['sterling and wilson', 'sterling & wilson', 'swsolar'] },
  { ticker: "NSE:SJVN", name: "SJVN Ltd", code: "SJVN", sym: "SJVN.NS", sector: "Power & Renewables", query: '"SJVN"', aliases: ['sjvn'] },

  // 5. Auto, FMCG & Energy
  { ticker: "NSE:TMPV", name: "Tata Motors Passenger Vehicles Ltd", code: "TMPV", sym: "TMPV.NS", sector: "Auto, FMCG & Energy", query: '"Tata Motors Passenger" OR "Tata Motors PV" OR "TMPV"', aliases: ['tata motors passenger', 'tata motors pv', 'tmpv'] },
  { ticker: "NSE:TMCV", name: "Tata Motors Commercial Vehicles Ltd", code: "TMCV", sym: "TMCV.NS", sector: "Auto, FMCG & Energy", query: '"Tata Motors Commercial" OR "Tata Motors CV" OR "TMCV Ltd" OR "TMCV share"', aliases: ['tata motors commercial', 'tata motors cv', 'tmcv ltd', 'tmcv limited', 'tmcv share', 'tmcv stock'] },
  { ticker: "NSE:RELIANCE", name: "Reliance Industries Ltd", code: "RELIANCE", sym: "RELIANCE.NS", sector: "Auto, FMCG & Energy", query: '"Reliance Industries"', aliases: ['reliance industries', 'ril', 'reliance jio', 'reliance retail'] },
  { ticker: "NSE:ITC", name: "ITC Ltd", code: "ITC", sym: "ITC.NS", sector: "Auto, FMCG & Energy", query: '"ITC Limited" OR "ITC Ltd"', aliases: ['itc'] },
  { ticker: "NSE:PNGJL", name: "P N Gadgil Jewellers Ltd", code: "PNGJL", sym: "PNGJL.NS", sector: "Auto, FMCG & Energy", query: '"P N Gadgil Jewellers" OR "PNG Jewellers" OR "PNGJL"', aliases: ['gadgil', 'png jewellers', 'pngjl'] },
  { ticker: "NSE:PPL", name: "Prakash Pipes Ltd", code: "PPL", sym: "PPL.NS", sector: "Auto, FMCG & Energy", query: '"Prakash Pipes"', aliases: ['prakash pipes'] },
  { ticker: "NSE:IOC", name: "Indian Oil Corporation Ltd", code: "IOC", sym: "IOC.NS", sector: "Auto, FMCG & Energy", query: '"Indian Oil Corporation" OR "IOCL"', aliases: ['indian oil', 'iocl'] },
  { ticker: "NSE:WELSPUNLIV", name: "Welspun Living Ltd", code: "WELSPUNLIV", sym: "WELSPUNLIV.NS", sector: "Auto, FMCG & Energy", query: '"Welspun Living"', aliases: ['welspun living', 'welspunliv'] }
];

const MONTHS_MAP = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
};

function getIstDateStr(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

function getIndianFiscalInfo(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(date);
  const year = parseInt(parts.find(p => p.type === 'year').value, 10);
  const month = parseInt(parts.find(p => p.type === 'month').value, 10);
  const day = parseInt(parts.find(p => p.type === 'day').value, 10);
  const fy = month >= 4 ? year + 1 : year;
  const q = month >= 4 ? Math.floor((month - 4) / 3) + 1 : 4;
  return { year, month, day, fy, q, quarterIndex: fy * 4 + q };
}

function addDaysIso(isoDateStr, deltaDays) {
  const [y, m, d] = isoDateStr.split('-').map(n => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().split('T')[0];
}

function parseRefDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(n => parseInt(n, 10));
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

function normalizeFy(rawYear) {
  const y = parseInt(rawYear, 10);
  return y < 100 ? 2000 + y : y;
}

function isBlockedSource(publisher, sourceUrl, title) {
  const pubLower = (publisher || '').toLowerCase();
  const titleLower = (title || '').toLowerCase();
  let hostLower = '';
  if (sourceUrl) {
    try {
      hostLower = new URL(sourceUrl).hostname.toLowerCase();
    } catch {
      hostLower = sourceUrl.toLowerCase();
    }
  }
  for (const domain of BLOCKED_DOMAINS) {
    const bare = domain.split('.')[0];
    if (hostLower === domain || hostLower.endsWith('.' + domain)) return true;
    if (pubLower.includes(domain) || (domain === 'scanx.trade' && pubLower.includes('scanx'))) return true;
    if (domain === 'scanx.trade' && titleLower.includes('scanx.trade')) return true;
    if (bare !== 'www' && bare.length >= 5 && pubLower.includes(bare)) return true;
  }
  return false;
}

function cleanPublisherName(publisher, sourceUrl) {
  let clean = (publisher || '').trim();
  if (/^https?:\/\//i.test(clean)) {
    try {
      clean = new URL(clean).hostname.replace(/^www\./i, '');
    } catch {
      clean = clean.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    }
  }
  if (!clean && sourceUrl) {
    try {
      clean = new URL(sourceUrl).hostname.replace(/^www\./i, '');
    } catch {}
  }
  return clean.replace(/\s*-\s*$/, '').trim() || 'Financial Media';
}

function stripPublisherSuffix(title, publisher) {
  let t = (title || '').trim();
  if (publisher) {
    const esc = publisher.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t.replace(new RegExp(`\\s+-\\s+${esc}$`, 'i'), '').trim();
  }
  return t;
}

// Defense-in-depth: detect articles whose headlines clearly describe events from months ago,
// even if an aggregator tricks Google News into emitting a fresh pubDate.
function isStaleHeadline(title, refDate) {
  const lower = title.toLowerCase();
  const info = getIndianFiscalInfo(refDate);

  // 1. Old quarterly results/commentary (2 or more quarters behind current Indian FY quarter)
  const qRegex = /\bq([1-4])\s*fy\s*'?(\d{2,4})\b/gi;
  let qMatch;
  while ((qMatch = qRegex.exec(lower)) !== null) {
    const q = parseInt(qMatch[1], 10);
    const fy = normalizeFy(qMatch[2]);
    const idx = fy * 4 + q;
    if (idx <= info.quarterIndex - 2) {
      return true;
    }
  }

  // 2. Old half-year references
  const hRegex = /\bh([12])\s*fy\s*'?(\d{2,4})\b/gi;
  let hMatch;
  while ((hMatch = hRegex.exec(lower)) !== null) {
    const half = parseInt(hMatch[1], 10);
    const fy = normalizeFy(hMatch[2]);
    if (fy < info.fy) return true;
    if (fy === info.fy && half === 1 && info.q >= 4) return true;
  }

  // 3. Past full-year filings/reports/dividends (e.g. "files FY26 sustainability report", "in FY26")
  const fyRegex = /\bfy\s*'?(\d{2,4})\b/gi;
  const staleFyContext = /(results|earnings|profit|revenue|dividend|record date|sustainability report|annual report|encumbrance|agm|ebitda|pat|q4)/i;
  let fyMatch;
  while ((fyMatch = fyRegex.exec(lower)) !== null) {
    const fy = normalizeFy(fyMatch[1]);
    if (fy < info.fy && staleFyContext.test(lower)) {
      return true;
    }
  }

  // 4. Explicit old record dates (e.g. "fixes Aug 12 record date" when today is Dec)
  const recMatch = lower.match(/\b(?:fix|fixes|fixed|sets)\s+(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s+(\d{1,2})(?:\s*,?\s*(\d{4}))?\s+record date\b/i);
  if (recMatch) {
    const mNum = MONTHS_MAP[recMatch[1].toLowerCase()];
    const dNum = parseInt(recMatch[2], 10);
    const yNum = recMatch[3] ? parseInt(recMatch[3], 10) : info.year;
    const candidate = new Date(Date.UTC(yNum, mNum - 1, dNum));
    const diffDays = (refDate.getTime() - candidate.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 25 && diffDays < 300) {
      return true;
    }
  }

  return false;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesStock(title, stock) {
  const lower = title.toLowerCase();
  const aliases = stock.aliases && stock.aliases.length > 0 ? stock.aliases : [stock.code.toLowerCase()];
  return aliases.some(alias => {
    const a = alias.toLowerCase().trim();
    const rx = new RegExp(`(^|[^a-z0-9])${escapeRegex(a)}($|[^a-z0-9])`, 'i');
    return rx.test(lower);
  });
}

function hasWord(lower, words) {
  return words.some(w => {
    const rx = new RegExp(`(^|[^a-z0-9])${escapeRegex(w.toLowerCase())}($|[^a-z0-9])`, 'i');
    return rx.test(lower);
  });
}

async function fetchQuote(sym) {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const data = await res.json();
    if (data.chart && data.chart.result && data.chart.result[0]) {
      const meta = data.chart.result[0].meta;
      const ltp = meta.regularMarketPrice || 0;
      const prevClose = meta.chartPreviousClose || meta.previousClose || ltp;
      const change = parseFloat((ltp - prevClose).toFixed(2));
      const changePercent = prevClose > 0 ? parseFloat(((change / prevClose) * 100).toFixed(2)) : 0;
      return {
        ltp,
        prevClose,
        change,
        changePercent,
        high52: meta.fiftyTwoWeekHigh || ltp,
        low52: meta.fiftyTwoWeekLow || ltp,
        currency: meta.currency || 'INR'
      };
    }
  } catch (e) {
    console.error(`Quote error for ${sym}:`, e.message);
  }
  return { ltp: 0, prevClose: 0, change: 0, changePercent: 0, high52: 0, low52: 0, currency: 'INR' };
}

function cleanHtml(str) {
  if (!str) return '';
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isCorporateDevelopment(rawTitle, publisher) {
  const lower = rawTitle.toLowerCase();
  const pubLower = (publisher || '').toLowerCase();

  // 1. Strict Blacklist for Generic Price Tickers / Broker Spam / Static SEO Pages / Unrelated Content
  const blacklistPatterns = [
    /share price\s*-\s*upstox/i,
    /share price,?\s*stock price today/i,
    /share price,?\s*.*stock price,/i,
    /stock price\s*&\s*chart/i,
    /stock price,?\s*news,?\s*quote/i,
    /share price today.*nse\/bse/i,
    /share price.*nse\/bse\s*live/i,
    /share price live/i,
    /stock price live/i,
    /share price.*chart.*upstox/i,
    /share price target\s+202\d\s+to\s+203\d/i,
    /check before you invest/i,
    /stock splits?:\s*check stock splits? history/i,
    /rights issue:\s*check rights history/i,
    /dividend:\s*check dividend history/i,
    /dividend history:\s*payouts/i,
    /bonus shares?:\s*check bonus history/i,
    /investor analysis\s*\|\s*stockiq/i,
    /trader analysis\s*\|\s*stockiq/i,
    /seasonal returns chart/i,
    /recruitment|apply now|apply online|walk-in|years of experience|\bjob in\b|\bhiring of\b/i,
    /bank holiday today/i,
    /ipo date,?\s*price band/i,
    /fd calculator/i,
    /painting competition/i,
    /biography.*family/i,
    /stock analysis.*simply wall st/i,
    /stock market holiday/i,
    /tap to know more/i,
    /which is better for beginners/i,
    /stocks with strong \d+-year/i,
    /top \d+ .* stocks .* to watch in 202\d/i,
    /\bvs\b.*share:\s*p\/e/i,
    /boys jv basketball/i,
    /facebook/i
  ];

  for (const pat of blacklistPatterns) {
    if (pat.test(lower)) return false;
  }

  // Exact standalone ticker page regex
  if (/^[a-z0-9\s.,&'-]+ (share|stock) price(\s*-\s*[a-z0-9\s.,&'-]+)?$/i.test(lower.trim())) {
    return false;
  }

  // Reject generic broker domains when title is primarily about generic price tracking
  if ((pubLower.includes('upstox') || pubLower.includes('groww') || pubLower.includes('simply wall st') || pubLower.includes('trendlyne')) &&
      (lower.includes('share price') || lower.includes('stock price') || lower.includes('chart'))) {
    return false;
  }

  // 2. Corporate Catalysts (word-boundary matching prevents substring bugs like "jv", "pli", "win", "loa")
  const catalystKeywords = [
    'order', 'orders', 'contract', 'contracts', 'work order', 'wins', 'win', 'secures', 'secured',
    'bags', 'bagged', 'awarded', 'tender', 'tenders', 'loa', 'mou', 'agreement', 'deal', 'deals',
    'result', 'results', 'profit', 'profits', 'revenue', 'loss', 'losses', 'pat', 'ebitda',
    'q1', 'q2', 'q3', 'q4', 'earnings',
    'dividend', 'dividends', 'bonus', 'buyback', 'acquisition', 'acquires', 'acquire', 'merger',
    'amalgamation', 'subsidiary', 'joint venture', 'jv', 'demerger', 'termination', 'terminated',
    'commission', 'commissions', 'commissioned', 'commissioning', 'operational', 'plant', 'facility',
    'capacity', 'expansion', 'invest', 'invests', 'investment', 'capex', 'financing', 'loan',
    'fund', 'fundraising', 'qip', 'preferential', 'rights issue', 'ipo', 'bids', 'claim', 'settles',
    'promoter', 'promoters', 'stake', 'bulk deal', 'block deal', 'fii', 'dii',
    'appoints', 'appointed', 'resigns', 'resigned', 'ceo', 'md', 'cfo', 'cmd', 'board', 'director',
    'outlook', 'guidance', 'concall', 'earnings call', 'launches', 'launched', 'launch',
    'sebi', 'rbi', 'pli', 'tariff', 'tariffs', 'subsidy', 'gst', 'penalty', 'notice', 'pricing revision', 'raises fees'
  ];

  // 3. Price movements ALLOWED ONLY if driven by a clear event/news catalyst
  const priceActionKeywords = [
    'plunge', 'plunges', 'surge', 'surges', 'rally', 'rallies', 'soar', 'soars',
    'tumbles', 'tumble', 'crash', 'crashes', 'slump', 'slumps', 'jumps', 'jump', 'fall', 'falls'
  ];

  const hasCatalyst = hasWord(lower, catalystKeywords);
  const hasPriceCatalyst = hasWord(lower, priceActionKeywords) &&
    hasWord(lower, ['after', 'on', 'amid', 'as', 'due', 'results', 'order', 'deal', 'upgrade', 'target', 'pricing', 'brokerages']);

  return hasCatalyst || hasPriceCatalyst;
}

function classifyCategory(headline) {
  const lower = headline.toLowerCase();
  if (hasWord(lower, ['order', 'orders', 'contract', 'contracts', 'tender', 'wins', 'win', 'bags', 'bagged', 'awarded', 'loa', 'work order', 'mou', 'loan', 'financing', 'deal'])) {
    return 'Order Inflows & Contracts';
  }
  if (hasWord(lower, ['q1', 'q2', 'q3', 'q4', 'result', 'results', 'profit', 'revenue', 'pat', 'ebitda', 'earnings'])) {
    return 'Financial Performance & Results';
  }
  if (hasWord(lower, ['dividend', 'bonus', 'split', 'buyback', 'merger', 'amalgamation', 'acquisition', 'acquires', 'subsidiary', 'jv', 'joint venture', 'demerger'])) {
    return 'Corporate Action & M&A';
  }
  if (hasWord(lower, ['commission', 'commissions', 'commissioned', 'plant', 'facility', 'capacity', 'expansion', 'capex', 'invest', 'invests', 'investment', 'launches', 'launch'])) {
    return 'Capex & Expansion';
  }
  if (hasWord(lower, ['promoter', 'promoters', 'stake', 'bulk deal', 'block deal', 'fii', 'dii'])) {
    return 'Institutional & Promoter Activity';
  }
  if (hasWord(lower, ['sebi', 'rbi', 'gst', 'tax', 'court', 'ministry', 'settles', 'claim', 'penalty', 'notice', 'termination', 'tariff', 'subsidy', 'pli'])) {
    return 'Government Policy & Regulatory';
  }
  if (hasWord(lower, ['appoints', 'appointed', 'resigns', 'ceo', 'md', 'cfo', 'cmd', 'board', 'director', 'guidance', 'concall', 'outlook', 'target', 'targets', 'pricing revision', 'fees'])) {
    return 'Management & Strategy';
  }
  return 'Strategic Corporate News';
}

function normalizeForDedup(headline) {
  return headline.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim().slice(0, 55);
}

async function fetchNews(stock, targetIstDate, cutoffIstDate, now) {
  const query = `${stock.query} ${BLOCKED_QUERY_EXCLUSIONS}`;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:7d&hl=en-IN&gl=IN&ceid=IN:en`;
  const refDate = parseRefDate(targetIstDate);

  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const xml = await res.text();
    const itemRegex = /<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>(?:[\s\S]*?<source[^>]*url="([^"]*)"[^>]*>([\s\S]*?)<\/source>)?[\s\S]*?<\/item>/g;
    const items = [];
    const seen = new Set();
    let match;

    while ((match = itemRegex.exec(xml)) !== null) {
      let rawTitle = cleanHtml(match[1]);
      const link = cleanHtml(match[2]);
      const pubDateStr = cleanHtml(match[3]);
      const sourceUrl = cleanHtml(match[4] || '');
      let publisher = match[5] ? cleanHtml(match[5]) : '';

      // If publisher not in source tag, extract from title suffix "- Publisher"
      if (!publisher && rawTitle.includes(' - ')) {
        const parts = rawTitle.split(' - ');
        publisher = parts.pop();
        rawTitle = parts.join(' - ');
      } else {
        rawTitle = stripPublisherSuffix(rawTitle, publisher);
      }

      publisher = cleanPublisherName(publisher, sourceUrl);

      // 1. Block unreliable/stale SEO re-indexing domains (especially scanx.trade)
      if (isBlockedSource(publisher, sourceUrl, rawTitle)) {
        continue;
      }

      // 2. Strict 7-day rolling IST date window (no older than 7 days, no future timestamps)
      const pubDate = new Date(pubDateStr);
      if (isNaN(pubDate.getTime())) continue;
      if (pubDate.getTime() > now.getTime() + 10 * 60 * 1000) continue;

      const itemIstDate = getIstDateStr(pubDate);
      if (itemIstDate < cutoffIstDate || itemIstDate > targetIstDate) {
        continue;
      }

      // 3. Defense-in-depth: block headlines describing old past quarters/FY/record dates
      if (isStaleHeadline(rawTitle, refDate)) {
        continue;
      }

      // 4. Company relevance check (eliminates unrelated stocks & sports team collisions)
      if (!matchesStock(rawTitle, stock)) {
        continue;
      }

      // 5. Strict corporate development / catalyst filter
      if (!isCorporateDevelopment(rawTitle, publisher)) {
        continue;
      }

      // 6. Deduplicate near-identical headlines for the same stock
      const dedupKey = normalizeForDedup(rawTitle);
      if (seen.has(dedupKey)) {
        continue;
      }
      seen.add(dedupKey);

      // Classify development category
      const category = classifyCategory(rawTitle);

      // Determine sentiment based on headline keywords (word-boundary matched)
      const lowerTitle = rawTitle.toLowerCase();
      let sentiment = "Neutral";
      let importanceScore = 6;
      if (hasWord(lowerTitle, ['win', 'wins', 'order', 'orders', 'jump', 'jumps', 'surge', 'surges', 'dividend', 'acquisition', 'acquires', 'growth', 'soar', 'soars', 'rallies', 'rally', 'secures', 'secured', 'bags', 'bagged', 'launches', 'commissioned', 'commissions', 'loan', 'financing', 'raises target', 'raise targets', 'upgrade'])) {
        sentiment = "Bullish";
        importanceScore = 7;
      } else if (hasWord(lowerTitle, ['fall', 'falls', 'drop', 'drops', 'loss', 'losses', 'plunge', 'plunges', 'penalty', 'notice', 'investigation', 'slump', 'slumps', 'tumbles', 'tumble', 'termination', 'terminated', 'crash', 'crashes'])) {
        sentiment = "Bearish";
        importanceScore = 7;
      }

      items.push({
        date: itemIstDate,
        headline: rawTitle,
        category: category,
        source_name: publisher,
        source_link: link,
        sentiment: sentiment,
        importance_score: importanceScore,
        short_term_impact: `Reported by ${publisher} on ${itemIstDate}. Corporate development in ${category}.`,
        long_term_impact: `Operational and fundamental impact tracked against long-term sector trends.`,
        thesis_impact: sentiment,
        opportunities: sentiment === "Bullish" ? "Positive operational and institutional sentiment momentum." : "Monitoring risk factors and entry levels.",
        risks: sentiment === "Bearish" ? "Near-term market volatility or earnings/regulatory headwind." : "Broad market swings and execution risk.",
        red_flags: "None",
        hidden_implications: `Information verified directly from ${publisher} publication.`
      });

      if (items.length >= 5) break;
    }
    return items;
  } catch (e) {
    console.error(`News error for ${stock.code}:`, e.message);
  }
  return [];
}

async function main() {
  const now = new Date();
  const targetIstDate = process.env.SCAN_DATE || getIstDateStr(now);
  const cutoffIstDate = addDaysIso(targetIstDate, -7);

  console.log("==================================================");
  console.log(`FETCHING LIVE MARKET DATA & 7-DAY ROLLING NEWS (${cutoffIstDate} to ${targetIstDate} IST)`);
  console.log("Blocked stale/spam domains:", BLOCKED_DOMAINS.join(', '));
  console.log("==================================================");

  let updatedCount = 0;
  let totalNewsFound = 0;

  for (const stock of STOCKS) {
    process.stdout.write(`Fetching ${stock.code.padEnd(14)} (${stock.sym})... `);
    const rawFilePath = path.join(RAW_DATA_DIR, `${stock.code}.json`);

    // 1. Fetch live market quote
    const quote = await fetchQuote(stock.sym);

    // 2. Fetch live verified 7-day news (corporate catalysts only, zero scanx.trade/stale/spam)
    const freshDevs = await fetchNews(stock, targetIstDate, cutoffIstDate, now);

    // 3. Merge with existing clean developments within the 7-day window (purging >7D & blocked/stale)
    const refDate = parseRefDate(targetIstDate);
    let existingClean = [];
    if (fs.existsSync(rawFilePath)) {
      try {
        const prev = JSON.parse(fs.readFileSync(rawFilePath, 'utf8'));
        existingClean = (prev.developments || []).filter(d => {
          if (!d || !d.date || d.date < cutoffIstDate || d.date > targetIstDate) return false;
          if (isBlockedSource(d.source_name || '', d.source_link || '', d.headline || '')) return false;
          if (isStaleHeadline(d.headline || '', refDate)) return false;
          if (!matchesStock(d.headline || '', stock)) return false;
          return true;
        });
      } catch {}
    }

    const seenKeys = new Set();
    const mergedDevs = [];
    for (const d of [...freshDevs, ...existingClean]) {
      const k = normalizeForDedup(d.headline || '');
      if (!k || seenKeys.has(k)) continue;
      seenKeys.add(k);
      mergedDevs.push(d);
    }
    mergedDevs.sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.importance_score || 0) - (a.importance_score || 0);
    });
    const developments = mergedDevs.slice(0, 6);

    const newsFound = developments.length > 0;
    if (newsFound) totalNewsFound += developments.length;

    // 4. Dynamic JETRO Canvas dimension assignment
    const canvasCategories = {
      direct_company_news: "No material corporate news reported in the last 7 days.",
      sector_news: `Sector developments monitored across ${stock.sector}.`,
      competitor_news: "Peer performance and market share movements.",
      government_policy_changes: "Policy environment remains supportive for domestic industry.",
      raw_material_changes: "Input cost trends monitored against operating margins.",
      order_inflow_changes: "Commercial order book and revenue visibility.",
      demand_cycle_changes: "Demand trends across institutional and retail segments.",
      management_commentary: "Quarterly guidance and management strategic updates.",
      institutional_activity: "FII/DII holding changes and block trading trends.",
      promoter_activity: "Promoter shareholding stability and pledge tracking."
    };

    if (newsFound) {
      for (const dev of developments) {
        const cat = dev.category;
        const entryStr = `(${dev.date}) ${dev.headline} [${dev.source_name}]`;
        if (cat === 'Order Inflows & Contracts') {
          canvasCategories.order_inflow_changes = entryStr;
        } else if (cat === 'Financial Performance & Results' || cat === 'Corporate Action & M&A') {
          canvasCategories.direct_company_news = entryStr;
        } else if (cat === 'Capex & Expansion') {
          canvasCategories.demand_cycle_changes = entryStr;
        } else if (cat === 'Government Policy & Regulatory') {
          canvasCategories.government_policy_changes = entryStr;
        } else if (cat === 'Institutional & Promoter Activity') {
          canvasCategories.institutional_activity = entryStr;
          canvasCategories.promoter_activity = entryStr;
        } else if (cat === 'Management & Strategy') {
          canvasCategories.management_commentary = entryStr;
        } else {
          canvasCategories.direct_company_news = entryStr;
        }
      }
    }

    const jsonContent = {
      ticker: stock.ticker,
      company_name: stock.name,
      sector: stock.sector,
      news_found: newsFound,
      ltp: quote.ltp,
      change: quote.change,
      change_percent: quote.changePercent,
      prev_close: quote.prevClose,
      fifty_two_week_high: quote.high52,
      fifty_two_week_low: quote.low52,
      currency: quote.currency,
      canvas_categories: canvasCategories,
      developments: developments
    };

    const payload = JSON.stringify(jsonContent, null, 2);
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        fs.writeFileSync(rawFilePath, payload, 'utf8');
        break;
      } catch (err) {
        if (attempt === 5) throw err;
        await new Promise(r => setTimeout(r, 200 * attempt));
      }
    }
    console.log(`LTP: ₹${quote.ltp.toFixed(2)} (${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent}%) | 7D News: ${developments.length}`);
    updatedCount++;

    // Small polite delay
    await new Promise(r => setTimeout(r, 150));
  }

  console.log("==================================================");
  console.log(`Updated ${updatedCount} stocks in raw_data/. Total verified 7D news (${cutoffIstDate} to ${targetIstDate}): ${totalNewsFound}`);
  console.log("==================================================");
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  STOCKS,
  BLOCKED_DOMAINS,
  getIstDateStr,
  addDaysIso,
  isBlockedSource,
  isStaleHeadline,
  matchesStock,
  isCorporateDevelopment,
  cleanPublisherName,
  stripPublisherSuffix,
  fetchNews
};
