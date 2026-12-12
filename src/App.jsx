import { useEffect, useState } from 'react';
import { SEED, CATEGORIES, ACCESS } from './data.js';

const DAY = 864e5;
const rs = n => '₹' + n.toLocaleString('en-IN');
const date = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const BANNED = /password|cookie|session[\s-]*(token|id|key|shar)|credential|shared?[\s-]*(account|login)|resell|resale/i;
const demo = () => [{ id: 'LL-DEMO1', listingId: 's1', title: SEED[0].title, provider: SEED[0].provider, units: 6, total: 210, created: Date.now() - 3 * DAY,
  log: [{ at: Date.now() - 2 * DAY, n: 1 }, { at: Date.now() - DAY, n: 2 }] }];
const used = b => b.log.reduce((s, x) => s + x.n, 0);
const status = b => b.cancelled ? 'Cancelled' : used(b) >= b.units ? 'Used up' : Date.now() > b.created + 30 * DAY ? 'Expired' : 'Active';

function useStored(key, init) {
  const [v, set] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem(key)); if (Array.isArray(s)) return s; } catch {}
    return init();
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, set];
}

const Card = ({ l }) => (
  <a className="card" href={'#/listing/' + l.id}>
    <span className="tag">{l.category}</span>
    <h3>{l.title}</h3>
    <p>{l.provider}{l.mine && ' (your listing)'}</p>
    <small>{l.access}</small>
    <div className="row"><b>{rs(l.price)} <small>per hour</small></b><span>{l.rating ? '★ ' + l.rating : 'New'}</span></div>
  </a>
);
const Empty = ({ text, to, cta }) => <div className="empty"><p>{text}</p><a className="btn" href={to}>{cta}</a></div>;

function Home({ listings }) {
  return <>
    <section className="hero">
      <div>
        <h1>Book AI lab time by the hour</h1>
        <p>LabLoop connects students with clubs, labs and makerspaces that are allowed to offer access. No shared passwords, ever.</p>
        <a className="btn" href="#/market">Browse the marketplace</a> <a className="btn alt" href="#/list">List your lab</a>
      </div>
      <div className="pass"><small>Sample access pass (simulated)</small><h2>Evening GPU bench</h2><p>Makerspace Kothrud</p><hr /><div className="row"><span>2 hours</span><b>₹240</b></div></div>
    </section>
    <h2>How it works</h2>
    <ol className="steps"><li><b>Pick a resource</b> and check how the provider is authorised to offer it.</li><li><b>Book hours</b> through a simulated checkout.</li><li><b>Track usage</b> from your dashboard.</li></ol>
    <h2>Featured resources</h2>
    <div className="grid">{listings.slice(0, 3).map(l => <Card key={l.id} l={l} />)}</div>
  </>;
}

function Market({ listings }) {
  const blank = { q: '', category: '', access: '', max: 200, sort: 'rating' };
  const [f, setF] = useState(blank);
  const bind = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) });
  const out = listings.filter(l => (l.title + l.provider + l.description + l.category).toLowerCase().includes(f.q.trim().toLowerCase())
    && (!f.category || l.category === f.category) && (!f.access || l.access === f.access) && (f.max >= 200 || l.price <= f.max))
    .sort((a, b) => f.sort === 'low' ? a.price - b.price : f.sort === 'high' ? b.price - a.price : b.rating - a.rating);
  return <>
    <h1>Marketplace</h1>
    <div className="filters">
      <label>Search<input placeholder="Try GPU or speech" {...bind('q')} /></label>
      <label>Category<select {...bind('category')}><option value="">All</option>{CATEGORIES.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Access type<select {...bind('access')}><option value="">All</option>{ACCESS.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Max price: {f.max >= 200 ? 'any' : rs(+f.max)}<input type="range" min="20" max="200" step="5" {...bind('max')} /></label>
      <label>Sort<select {...bind('sort')}><option value="rating">Top rated</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>
      <button className="btn alt" onClick={() => setF(blank)}>Clear filters</button>
    </div>
    <p>{out.length} result{out.length !== 1 && 's'}</p>
    {out.length ? <div className="grid">{out.map(l => <Card key={l.id} l={l} />)}</div> : <div className="empty">No matches. Clear filters or try another word.</div>}
  </>;
}

function Detail({ l }) {
  return <div className="split">
    <article>
      <a href="#/market">Back to marketplace</a>
      <h1>{l.title}</h1><p>{l.provider}, {l.rating ? 'rated ' + l.rating : 'not yet rated'}</p><p>{l.description}</p>
      <h3>Access method</h3><p>{l.access}</p>
      <h3>Provider’s authorisation statement</h3><p>{l.authorisation}</p>
      <p className="note">Demo listing: LabLoop has not verified this statement, and no real access is issued.</p>
    </article>
    <aside className="pass"><h2>{rs(l.price)} <small>per hour</small></h2><p>Hours stay valid for 30 days.</p>
      {l.mine ? <p>This is your own listing.</p> : <a className="btn" href={'#/checkout/' + l.id}>Book hours</a>}</aside>
  </div>;
}

function Checkout({ l, book }) {
  const [units, setUnits] = useState(2);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const submit = e => {
    e.preventDefault();
    book({ id: 'LL-' + Date.now().toString(36).toUpperCase(), listingId: l.id, title: l.title, provider: l.provider, units: +units, total: units * l.price, name, email, created: Date.now(), log: [] });
    location.hash = '/dashboard';
  };
  return <form className="panel" onSubmit={submit}>
    <h1>Simulated checkout</h1>
    <p className="note">No money moves and no card or UPI details are collected.</p>
    <h3>{l.title}</h3>
    <label>Your name<input required pattern=".*\S.*" value={name} onChange={e => setName(e.target.value)} /></label>
    <label>College email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label>Hours (1 to 20)<input required type="number" min="1" max="20" step="1" value={units} onChange={e => setUnits(e.target.value)} /></label>
    <label className="check"><input type="checkbox" required />I will use this access myself and follow the provider’s rules.</label>
    <div className="row"><span>Total (simulated)</span><b>{rs(Math.max(0, units * l.price))}</b></div>
    <button className="btn">Confirm simulated payment</button> <a href={'#/listing/' + l.id}>Cancel</a>
  </form>;
}

function ListForm({ add }) {
  const [err, setErr] = useState('');
  const submit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (['title', 'provider', 'description', 'authorisation'].some(k => !d[k].trim())) return setErr('Fill in every field with real text.');
    if (BANNED.test(Object.values(d).join(' '))) return setErr('Listings cannot mention passwords, cookies, session or credential sharing, shared accounts or resale. Describe access you are authorised to provide.');
    const id = 'u' + Date.now();
    add({ ...d, id, price: +d.price, rating: 0, mine: true });
    location.hash = '/listing/' + id;
  };
  return <form className="panel" onSubmit={submit}>
    <h1>List a resource</h1>
    <p>Only list resources you own or have the vendor’s written permission to offer.</p>
    <label>Title<input name="title" required maxLength="60" /></label>
    <label>Provider or club name<input name="provider" required maxLength="50" /></label>
    <label>Category<select name="category">{CATEGORIES.map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Access type<select name="access">{ACCESS.map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Price per hour (₹)<input name="price" type="number" min="1" max="1000" required /></label>
    <label>Description<textarea name="description" required maxLength="300" /></label>
    <label>What authorises you to offer this?<textarea name="authorisation" required maxLength="300" /></label>
    <label className="check"><input type="checkbox" required />I confirm I am authorised to provide this access.</label>
    {err && <p className="error" role="alert">{err}</p>}
    <button className="btn">Publish listing</button>
  </form>;
}

function Dashboard({ bookings, setBookings, mine, remove, reset }) {
  const [tab, setTab] = useState('Active');
  const update = (id, fn) => setBookings(bs => bs.map(b => b.id === id ? fn(b) : b));
  const active = bookings.filter(b => status(b) === 'Active');
  const shown = tab === 'Active' ? active : bookings;
  const week = [...Array(7)].map((_, i) => {
    const t = Date.now() - (6 - i) * DAY, day = new Date(t).toDateString();
    return { t, n: bookings.flatMap(b => b.log).filter(x => new Date(x.at).toDateString() === day).reduce((s, x) => s + x.n, 0) };
  });
  const peak = Math.max(1, ...week.map(d => d.n));
  return <>
    <h1>Your dashboard</h1>
    <div className="stats">
      <div><b>{active.reduce((s, b) => s + b.units - used(b), 0)}</b>hours left</div>
      <div><b>{bookings.reduce((s, b) => s + used(b), 0)}</b>hours used</div>
      <div><b>{rs(bookings.filter(b => !b.cancelled).reduce((s, b) => s + b.total, 0))}</b>simulated spend</div>
    </div>
    <h2>Usage in the last 7 days</h2>
    <div className="chart">{week.map(d => <div key={d.t}><span>{d.n}h</span><i style={{ height: d.n / peak * 80 }} />{date(d.t)}</div>)}</div>
    <div className="tabs">{['Active', 'History'].map(x => <button key={x} aria-pressed={tab === x} onClick={() => setTab(x)}>{x === 'Active' ? 'Active bookings' : 'Booking history'}</button>)}</div>
    {!shown.length && <Empty text="No bookings here yet." to="#/market" cta="Find a resource" />}
    {shown.map(b => <div className="panel booking" key={b.id}>
      <div className="row"><h3>{b.title}</h3><span className="tag">{status(b)}</span></div>
      <p>{b.provider}. {b.id}, booked {date(b.created)}, {rs(b.total)} simulated. Valid until {date(b.created + 30 * DAY)}.</p>
      <progress max={b.units} value={used(b)} aria-label="Hours used" /><p>{used(b)} of {b.units} hours used</p>
      {status(b) === 'Active' && <button className="btn" onClick={() => update(b.id, x => ({ ...x, log: [...x.log, { at: Date.now(), n: 1 }] }))}>Simulate 1 hour of use</button>}
      {status(b) === 'Active' && !b.log.length && <button className="btn alt" onClick={() => update(b.id, x => ({ ...x, cancelled: true }))}>Cancel booking</button>}
      {b.log.length > 0 && <details><summary>Usage log</summary>{b.log.map((x, i) => <p key={i}>{new Date(x.at).toLocaleString('en-IN')}: {x.n} hour(s), simulated</p>)}</details>}
    </div>)}
    <h2>Your listings</h2>
    {mine.length ? <div className="grid">{mine.map(l => <div key={l.id}><Card l={l} /><button className="btn alt" onClick={() => remove(l.id)}>Remove listing</button></div>)}</div>
      : <Empty text="You have not listed anything." to="#/list" cta="List a resource" />}
    <p><button className="link" onClick={reset}>Reset demo data</button></p>
  </>;
}

export default function App() {
  const [hash, setHash] = useState(location.hash);
  const [mine, setMine] = useStored('labloop.listings', () => []);
  const [bookings, setBookings] = useStored('labloop.bookings', demo);
  useEffect(() => {
    const go = () => { setHash(location.hash); scrollTo(0, 0); };
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  const [, page = '', id] = hash.split('/');
  const listings = [...SEED, ...mine];
  const l = listings.find(x => x.id === id);
  let view;
  if (!page) view = <Home listings={listings} />;
  else if (page === 'market') view = <Market listings={listings} />;
  else if (page === 'listing' && l) view = <Detail l={l} />;
  else if (page === 'checkout' && l && !l.mine) view = <Checkout key={l.id} l={l} book={b => setBookings(x => [b, ...x])} />;
  else if (page === 'list') view = <ListForm add={x => setMine(m => [...m, x])} />;
  else if (page === 'dashboard') view = <Dashboard bookings={bookings} setBookings={setBookings} mine={mine}
    remove={i => setMine(m => m.filter(x => x.id !== i))} reset={() => { setMine([]); setBookings(demo()); }} />;
  else view = <Empty text="That page or listing does not exist." to="#/market" cta="Go to marketplace" />;
  return <>
    <div className="banner">Demo: all access and payments are simulated.</div>
    <header><a className="logo" href="#/">LabLoop</a><nav>{[['market', 'Marketplace'], ['list', 'List a resource'], ['dashboard', 'Dashboard']].map(([p, t]) =>
      <a key={p} href={'#/' + p} aria-current={page === p ? 'page' : undefined}>{t}</a>)}</nav></header>
    <main>{view}</main>
    <footer>LabLoop supports provider-authorised access only. Sharing passwords, cookies or sessions and reselling subscriptions are not allowed.</footer>
  </>;
}
