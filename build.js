/**
 * build.js — à lancer avec `node build.js` (aucune dépendance).
 *
 * À partir des fichiers Markdown écrits par le CMS (/admin → _posts/), génère :
 *   - data.json            : articles + flyers lus par la page d'accueil (script.js)
 *   - blog/<slug>/index.html : une vraie page par article publié (titre, description,
 *                            image Open Graph, lien retour) → indexable par Google
 *   - blog/index.html      : la liste de tous les articles
 *   - sitemap.xml          : l'accueil, /blog/ et chaque article
 *
 * Un article daté dans le futur n'a pas encore de page : il apparaîtra au premier
 * build après sa date (le workflow GitHub tourne chaque jour).
 */
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.drpatrickfouenang.com';
const WA = '237699485207';
const ROOT = __dirname;

/* ---------- Lecture des fichiers Markdown du CMS ---------- */

// Lit une valeur YAML simple (avec guillemets éventuels)
function cleanValue(raw) {
  let v = raw.trim();
  if (v.startsWith('"') && v.endsWith('"')) {
    v = v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  } else if (v.startsWith("'") && v.endsWith("'")) {
    v = v.slice(1, -1).replace(/''/g, "'");
  }
  return v;
}

// Extrait l'en-tête (entre les ---) et le contenu d'un fichier Markdown.
// Gère les valeurs longues que le CMS écrit sur plusieurs lignes.
function parseMD(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8').replace(/\r\n/g, '\n');
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = {};
  if (!match) return data;

  let currentKey = null;
  const raw = {};
  match[1].split('\n').forEach(line => {
    const keyMatch = line.match(/^([A-Za-z0-9_]+):\s?(.*)$/);
    if (keyMatch && !/^\s/.test(line)) {
      currentKey = keyMatch[1];
      raw[currentKey] = keyMatch[2];
    } else if (currentKey && line.trim()) {
      raw[currentKey] += ' ' + line.trim(); // ligne de continuation
    }
  });
  Object.keys(raw).forEach(k => { data[k] = cleanValue(raw[k]); });

  const body = match[2].trim();
  if (body) data.body = body;
  return data;
}

// Adresse web propre : minuscules, sans accents ni caractères spéciaux.
function slugify(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function getFiles(dir) {
  const fullPath = path.join(ROOT, dir);
  if (!fs.existsSync(fullPath)) return [];
  return fs.readdirSync(fullPath)
    .filter(file => file.endsWith('.md'))
    .sort()
    .map(file => ({ ...parseMD(path.join(fullPath, file)), slug: slugify(file.replace(/\.md$/, '')) }));
}

/* ---------- Markdown → HTML (titres, listes, gras, italique, liens) ---------- */

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function inlineMd(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-slate-800 font-bold">$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, (m, label, href) => {
      const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${href}"${ext} class="text-sky-600 font-semibold underline">${label}</a>`;
    });
}

function markdownToHtml(md) {
  const out = [];
  let para = [], list = null;
  const flushPara = () => {
    if (para.length) out.push(`<p class="mb-5 text-slate-600 leading-relaxed">${inlineMd(para.join(' '))}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.tag} class="${list.tag === 'ul' ? 'list-disc' : 'list-decimal'} pl-6 space-y-2 mb-5 text-slate-600">` +
      list.items.map(i => `<li>${inlineMd(i)}</li>`).join('') + `</${list.tag}>`);
    list = null;
  };
  md.replace(/\r\n/g, '\n').split('\n').forEach(line => {
    const t = line.trim();
    let m;
    if (!t) { flushPara(); flushList(); return; }
    if ((m = t.match(/^(#{1,4})\s+(.*)$/))) {
      flushPara(); flushList();
      out.push(`<h2 class="font-bold text-slate-900 text-xl sm:text-2xl mt-10 mb-4">${inlineMd(m[2])}</h2>`);
      return;
    }
    if ((m = t.match(/^[*-]\s+(.*)$/)) || (m = t.match(/^\d+[.)]\s+(.*)$/))) {
      flushPara();
      const tag = /^\d/.test(t) ? 'ol' : 'ul';
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push(m[1]);
      return;
    }
    flushList();
    para.push(t);
  });
  flushPara(); flushList();
  return out.join('\n');
}

/* ---------- Gabarit HTML commun aux pages du blog ---------- */

const abs = url => (/^https?:/.test(url) ? url : SITE + (url.startsWith('/') ? '' : '/') + url);
const icon = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="/icons.svg#i-${name}"/></svg>`;
const frDate = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Douala' });
const isoDay = d => new Date(d).toISOString().slice(0, 10);

function page({ title, description, canonical, image, ogType = 'website', jsonLd, body }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="${canonical}">
    <meta property="og:type" content="${ogType}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${esc(abs(image))}">
    <meta property="og:locale" content="fr_FR">
    <meta property="og:site_name" content="Cabinet Dentaire Patrick FOUENANG">
    <meta name="twitter:card" content="summary_large_image">
${jsonLd ? `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n` : ''}    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&family=Playfair+Display:wght@700&display=swap">
    <link rel="stylesheet" href="/tailwind.css">
    <link rel="stylesheet" href="/style.css">
</head>
<body class="bg-white text-slate-800">
    <nav class="sticky top-0 w-full z-50 glass-nav" aria-label="Navigation">
        <div class="container mx-auto px-4 py-3 flex justify-between items-center gap-3">
            <a href="/" class="flex items-center space-x-3 min-w-0" aria-label="Cabinet Dentaire Fouenang — accueil">
                <div class="w-10 h-10 shrink-0 bg-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">${icon('tooth', 'text-xl')}</div>
                <div class="min-w-0">
                    <span class="text-base sm:text-lg font-extrabold text-slate-900 block leading-none">CABINET DENTAIRE</span>
                    <span class="text-[9px] uppercase tracking-[0.3em] text-sky-600 font-bold">FOUENANG</span>
                </div>
            </a>
            <div class="flex items-center gap-2 shrink-0">
                <a href="tel:+237699485207" class="hidden sm:inline-flex items-center gap-2 text-sm font-bold text-slate-700 px-3 py-2 hover:text-sky-600">${icon('phone')} +237 699 48 52 07</a>
                <a href="/#rdv" class="bg-sky-600 text-white text-xs font-bold uppercase px-4 py-2.5 rounded-full hover:bg-sky-700 transition">Prendre RDV</a>
            </div>
        </div>
    </nav>
${body}
    <footer class="bg-slate-900 text-white py-12">
        <div class="container mx-auto px-4 text-center text-sm">
            <p class="text-sky-400 font-bold mb-3 uppercase tracking-[0.3em]">Patrick FOUENANG</p>
            <p class="text-slate-300">Akwa, face du Palais JIKA, Douala, Cameroun</p>
            <p class="mt-2"><a href="tel:+237699485207" class="font-bold hover:text-sky-300">+237 699 48 52 07</a> · <span class="text-slate-300">Lun–Sam, 8 h – 18 h</span></p>
            <p class="mt-6"><a href="/" class="text-sky-400 font-bold hover:text-sky-300">← Retour à l'accueil</a></p>
        </div>
    </footer>
</body>
</html>
`;
}

function articlePage(post) {
  const url = `${SITE}${post.url}`;
  const waText = encodeURIComponent(`Bonjour Dr Patrick FOUENANG, j'ai lu votre article « ${post.title} » et je souhaite prendre RDV.`);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.desc,
    image: abs(post.image),
    mainEntityOfPage: url,
    ...(post.date ? { datePublished: new Date(post.date).toISOString() } : {}),
    author: { '@type': 'Person', name: 'Patrick FOUENANG' },
    publisher: { '@type': 'Dentist', name: 'Cabinet Dentaire Patrick FOUENANG', url: SITE }
  };
  const body = `
    <main class="bg-slate-50 pb-20">
        <article class="container mx-auto px-4 max-w-3xl">
            <nav class="pt-8 pb-6 text-sm" aria-label="Fil d'Ariane">
                <a href="/" class="text-sky-600 font-bold hover:underline">Accueil</a>
                <span class="text-slate-400 mx-2">/</span>
                <a href="/blog/" class="text-sky-600 font-bold hover:underline">Blog</a>
            </nav>
            <header class="mb-8">
                ${post.tag ? `<span class="inline-block bg-sky-600 text-white text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-wide">${esc(post.tag)}</span>` : ''}
                <h1 class="text-3xl sm:text-5xl font-bold text-slate-900 leading-tight mt-4">${esc(post.title)}</h1>
                <p class="text-slate-500 mt-4 text-lg">${esc(post.desc)}</p>
                <p class="text-slate-400 text-sm mt-4">Par Patrick FOUENANG, dentiste &amp; stomatologiste à Douala${post.date ? ` · <time datetime="${isoDay(post.date)}">${frDate(post.date)}</time>` : ''}</p>
            </header>
            ${post.image ? `<img src="${esc(post.image)}" alt="" class="w-full max-h-[32rem] object-contain bg-white rounded-3xl shadow-sm mb-10">` : ''}
            <div class="article-body bg-white rounded-3xl shadow-sm p-6 sm:p-10">
${markdownToHtml(post.body || '')}
            </div>
            <aside class="mt-10 bg-sky-600 text-white rounded-3xl p-8 text-center">
                <p class="text-2xl font-bold" style="font-family:'Playfair Display',serif">Une question ? Parlons-en au cabinet.</p>
                <p class="text-sky-100 mt-2">Akwa, face du Palais JIKA · du lundi au samedi, 8 h – 18 h</p>
                <div class="flex flex-wrap justify-center gap-3 mt-6">
                    <a href="https://wa.me/${WA}?text=${waText}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 bg-white text-sky-700 font-bold px-6 py-3 rounded-full hover:bg-sky-50">${icon('whatsapp')} Prendre RDV sur WhatsApp</a>
                    <a href="tel:+237699485207" class="inline-flex items-center gap-2 border border-white/60 font-bold px-6 py-3 rounded-full hover:bg-white/10">${icon('phone')} Appeler</a>
                </div>
            </aside>
            <p class="mt-10 text-center"><a href="/#blog" class="text-sky-600 font-bold hover:underline">← Tous les articles</a></p>
        </article>
    </main>`;
  return page({
    title: `${post.title} | Dr Patrick Fouenang, dentiste à Douala`,
    description: post.desc || post.title,
    canonical: url,
    image: post.image || '/hero-cabinet-1200.webp',
    ogType: 'article',
    jsonLd,
    body
  });
}

function blogIndexPage(posts) {
  const cards = posts.map(p => `
                <a href="${p.url}" class="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col">
                    <div class="h-52 bg-slate-200 overflow-hidden"><img src="${esc(p.image)}" alt="" loading="lazy" class="w-full h-full object-cover"></div>
                    <div class="p-6 flex flex-col flex-1">
                        ${p.tag ? `<span class="self-start bg-sky-50 text-sky-700 text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-wide mb-3">${esc(p.tag)}</span>` : ''}
                        <h2 class="font-bold text-lg text-slate-900 mb-2" style="font-family:inherit">${esc(p.title)}</h2>
                        <p class="text-slate-500 text-sm">${esc(p.desc)}</p>
                    </div>
                </a>`).join('');
  const body = `
    <main class="bg-slate-50 py-12 pb-20">
        <div class="container mx-auto px-4">
            <h1 class="text-4xl font-bold text-slate-900 text-center">Actualités &amp; Conseils</h1>
            <p class="text-slate-500 text-center mt-3 mb-12">Les conseils du Dr Patrick Fouenang, dentiste à Douala Akwa.</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">${cards}
            </div>
        </div>
    </main>`;
  return page({
    title: 'Blog dentaire — Conseils du Dr Patrick Fouenang, dentiste à Douala',
    description: 'Implant, détartrage, blanchiment, urgences : les conseils du cabinet dentaire Patrick Fouenang à Douala Akwa.',
    canonical: `${SITE}/blog/`,
    image: '/hero-cabinet-1200.webp',
    body
  });
}

/* ---------- Génération ---------- */

const now = new Date();
const isPublished = item => !item.date || isNaN(new Date(item.date)) || new Date(item.date) <= now;
const byDateDesc = (a, b) => new Date(b.date || 0) - new Date(a.date || 0);

const blog = getFiles('_posts/blog');
const flyers = getFiles('_posts/flyers');
const published = blog.filter(isPublished).sort(byDateDesc);
published.forEach(p => { p.url = `/blog/${p.slug}/`; });

// Les éléments datés dans le futur restent dans data.json (sans "url") :
// la page d'accueil ne les affiche qu'une fois leur page générée.
fs.writeFileSync(path.join(ROOT, 'data.json'), JSON.stringify({
  blog: blog.map(({ body, ...rest }) => rest),
  flyers
}));

// Pages du blog (le dossier est entièrement régénéré à chaque build)
const blogDir = path.join(ROOT, 'blog');
fs.rmSync(blogDir, { recursive: true, force: true });
fs.mkdirSync(blogDir, { recursive: true });
fs.writeFileSync(path.join(blogDir, 'index.html'), blogIndexPage(published));
published.forEach(p => {
  fs.mkdirSync(path.join(blogDir, p.slug), { recursive: true });
  fs.writeFileSync(path.join(blogDir, p.slug, 'index.html'), articlePage(p));
});

// Sitemap
const latest = published.find(p => p.date);
const urls = [
  { loc: `${SITE}/`, lastmod: latest && isoDay(latest.date), priority: '1.0' },
  { loc: `${SITE}/blog/`, lastmod: latest && isoDay(latest.date), priority: '0.8' },
  ...published.map(p => ({ loc: `${SITE}${p.url}`, lastmod: p.date && isoDay(p.date), priority: '0.7' }))
];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url>\n    <loc>${encodeURI(u.loc)}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}    <priority>${u.priority}</priority>\n  </url>`).join('\n') +
  '\n</urlset>\n');

console.log(`✅ data.json : ${blog.length} articles (${published.length} publiés), ${flyers.length} flyers.`);
console.log(`✅ ${published.length} pages d'article dans blog/, sitemap.xml : ${urls.length} adresses.`);
