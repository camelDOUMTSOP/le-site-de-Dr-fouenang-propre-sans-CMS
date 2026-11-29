/** DONNÉES DU CABINET **/

const SERVICES = [
    { title: "Prothèses Fixes & Bridges", desc: "Retrouvez le confort d'une dentition complète et fonctionnelle. Nos bridges céramo-métalliques permettent de remplacer une ou plusieurs dents manquantes en s'appuyant sur les dents voisines.", icon: "tooth" },
    { title: "Stomatologie", desc: "Pathologies de la bouche et des mâchoires, expertise médicale complète.", icon: "stethoscope" },
    { title: "Travaux de Prothèse", desc: "Conception de prothèses fixes (couronnes) et mobiles sur-mesure.", icon: "teeth-open" },
    { title: "Soins Conservateurs", desc: "Traitement des caries et préservation de vos dents naturelles.", icon: "shield-heart" },
    { title: "Esthétique Dentaire", desc: "Blanchiment professionnel et facettes pour un sourire parfait.", icon: "wand-magic-sparkles" }
];

/* Galerie « Immersion dans notre cabinet » : uniquement le cabinet et l'équipe.
   Les photos cliniques (bouches, bagues, moulage) sont dans « Résultats ». */
const GALLERY_ITEMS = [
    { src: '/GAL13.webp', w: 1600, h: 1066, alt: "Le Dr Fouenang examine un jeune patient au fauteuil" },
    { src: '/GAL14.webp', w: 1600, h: 1066, alt: "Le Dr Fouenang au travail dans la salle de soins, une assistante en arrière-plan" },
    { src: '/GAL10.webp', w: 1080, h: 715, alt: "Le Dr Fouenang et son équipe en blouse au cabinet" },
    { src: '/GAL6.webp',  w: 1080, h: 715, alt: "Soin dentaire en cours au cabinet d'Akwa" },
    { src: '/GAL7.webp',  w: 1080, h: 715, alt: "Le Dr Fouenang soigne une patiente installée au fauteuil" },
    { src: '/GAL8.webp',  w: 1080, h: 715, alt: "Le Dr Fouenang concentré pendant un soin" }
];

/* Résultats cliniques.
   - type 'ba'    : photo comparative, moitié gauche = avant, moitié droite = après
   - type 'photo' : photo clinique simple (traitement en cours, prothèse…)
   - soin         : nom du soin affiché sous la photo — À FAIRE VALIDER PAR LE CABINET
                    (laisser vide tant que le cabinet n'a pas confirmé)
   - sensitive    : image de chirurgie (sang) floutée derrière un avertissement
   Avant toute publication, le cabinet doit confirmer l'accord écrit des patients. */
const BEFORE_AFTER = [
    { type: 'ba', img: '/AVAP1.webp', soin: '', alt: "Comparaison avant / après d'un traitement des dents antérieures" },
    { type: 'ba', img: '/AVAP2.webp', soin: '', alt: "Comparaison avant / après d'un traitement dentaire" },
    { type: 'ba', img: '/av-ap3.webp', soin: '', alt: "Comparaison avant / après d'un traitement des incisives" },
    { type: 'ba', img: '/AVAP6.webp', soin: '', alt: "Comparaison avant / après d'un traitement des dents du haut" },
    { type: 'ba', img: '/AVAP7.webp', soin: '', sensitive: true, alt: "Comparaison avant / après d'une intervention chirurgicale et de la pose de dents" },
    { type: 'photo', img: '/GAL2.webp', soin: 'Prothèse dentaire : du modèle à la bouche', alt: "Prothèse dentaire sur modèle en plâtre, puis en place chez le patient" },
    { type: 'photo', img: '/GAL4.webp', soin: 'Orthodontie : traitement par bagues', alt: "Patient porteur de bagues orthodontiques" },
    { type: 'photo', img: '/GAL3.webp', soin: 'Orthodontie : traitement par bagues', alt: "Sourire d'un patient porteur de bagues orthodontiques" },
    { type: 'photo', img: '/GAL1.webp', soin: 'Appareil orthodontique amovible', alt: "Appareil orthodontique amovible posé sur un moulage dentaire" }
];

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function icon(name, cls = '') {
    return `<svg class="ic ${cls}" aria-hidden="true"><use href="/icons.svg#i-${name}"/></svg>`;
}

/** ============================================
    INITIALISATION — tout démarre ici
    ============================================ **/

document.addEventListener('DOMContentLoaded', () => {

    /* --- MENU MOBILE --- */
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            const open = menu.classList.toggle('hidden') === false;
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
            toggle.querySelector('use').setAttribute('href', open ? '/icons.svg#i-xmark' : '/icons.svg#i-bars');
        });
        menu.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', closeMenu));
    }

    /* --- SERVICES --- */
    const sGrid = document.getElementById('services-grid');
    if (sGrid) {
        sGrid.innerHTML = SERVICES.map(s => `
                <div class="service-card bg-white p-10 rounded-[2rem] text-center">
                    <div class="w-16 h-16 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-6">
                        ${icon(s.icon)}
                    </div>
                    <h3 class="font-bold text-xl mb-4">${s.title}</h3>
                    <p class="text-slate-500 text-sm leading-relaxed">${s.desc}</p>
                </div>`).join('');
    }

    /* --- CHARGEMENT DES FLYERS CMS --- */
    loadCMSFlyers('flyers-slider');

    /* --- GALERIE --- */
    const gSlider = document.getElementById('gallery-slider');
    if (gSlider) {
        gSlider.innerHTML = GALLERY_ITEMS.map((item, i) => `
                <div class="shrink-0 w-full aspect-[4/3] md:aspect-[21/9]">
                    <img src="${item.src}" alt="${esc(item.alt)}" width="${item.w}" height="${item.h}" ${i ? 'loading="lazy"' : ''} class="w-full h-full object-cover">
                </div>`).join('');
    }

    /* --- CAS CLINIQUES --- */
    const baSlider = document.getElementById('before-after-slider');
    if (baSlider) {
        baSlider.innerHTML = BEFORE_AFTER.map((cas, i) => {
            const isBA = cas.type === 'ba';
            const labels = isBA ? `
                        <span class="ba-label" style="left:0.75rem">Avant</span>
                        <span class="ba-label ba-label--after" style="left:calc(50% + 0.75rem)">Après</span>` : '';
            const cover = cas.sensitive ? `
                        <div class="sensitive-cover absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/60 text-white p-6">
                            <p class="font-bold text-sm sm:text-base max-w-xs">Photo d'intervention chirurgicale : présence de sang.</p>
                            <button type="button" onclick="this.closest('.sensitive').classList.add('revealed')" class="inline-flex items-center gap-2 bg-white text-slate-900 font-bold text-sm px-5 py-2.5 rounded-full hover:bg-slate-100">
                                ${icon('eye')} Afficher la photo
                            </button>
                        </div>` : '';
            const caption = cas.soin
                ? `<h4 class="font-bold text-lg sm:text-xl">${esc(cas.soin)}</h4>`
                : `<h4 class="font-bold text-lg sm:text-xl">Cas clinique</h4>`;
            return `
                <figure class="shrink-0 w-full p-4 sm:p-8 text-center" style="flex: 0 0 100%">
                    <div class="relative aspect-square sm:aspect-[16/10] ${isBA ? 'bg-slate-100' : 'bg-slate-900'} rounded-2xl overflow-hidden mb-5 ${cas.sensitive ? 'sensitive' : ''}">
                        <img src="${cas.img}" alt="${esc(cas.alt)}" width="1280" height="1280" loading="lazy" class="w-full h-full ${isBA ? 'object-cover' : 'object-contain'}">
                        ${labels}${cover}
                    </div>
                    <figcaption>${caption}
                        <p class="text-slate-500 text-xs mt-1">${i + 1} / ${BEFORE_AFTER.length}</p>
                    </figcaption>
                </figure>`;
        }).join('');
    }

    /* --- BLOG (cartes qui pointent vers les pages /blog/<slug>/) --- */
    const bGrid = document.getElementById('blog-grid');
    if (bGrid) {
        loadCMSPosts(bGrid);
    }

    /* --- AUTO-DÉFILEMENT (s'arrête dès que le visiteur utilise les flèches) --- */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
        galleryTimer = setInterval(() => slideGallery(1), 3000);
        baTimer = setInterval(() => slideBA(1), 4000);
    }

    /* --- FORMULAIRE WHATSAPP (CORRIGÉ & SÉCURISÉ) --- */
    const waForm = document.getElementById('whatsapp-form');
    if (waForm) {
        waForm.onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('p-name').value;
            const motif = document.getElementById('p-motif').value;
            
            // Sécurité UX : s'assure qu'un vrai motif a été sélectionné
            if (!motif || motif === "") {
                alert("Veuillez sélectionner un motif pour votre consultation.");
                return;
            }
            
            const text = `Bonjour Dr Patrick FOUENANG, je souhaite prendre RDV.\nNom: ${name}\n.Motif: ${motif}`;
            window.open(`https://wa.me/237699485207?text=${encodeURIComponent(text)}`, '_blank');
        };
    }

    /* --- Lien direct vers la prise de RDV (ex. depuis une page d'article : /#rdv) --- */
    if (location.hash === '#rdv') openModal();

    /* --- Touche Échap : ferme la fenêtre ouverte --- */
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        closeModal(); closeUrgence(); closeFlyer(); closeMenu();
    });
});

function closeMenu() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!menu || menu.classList.contains('hidden')) return;
    menu.classList.add('hidden');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
    toggle.querySelector('use').setAttribute('href', '/icons.svg#i-bars');
}

/** Publication programmée : un élément daté dans le futur reste caché
    jusqu'à sa date. Sans date = visible. **/
function isPublished(item) {
    if (!item.date) return true;
    const d = new Date(item.date);
    return isNaN(d) || d <= new Date();
}

/** Blog : data.json (généré par build.js) liste les articles ; seuls ceux dont la
    page /blog/<slug>/ a été générée (champ "url") et dont la date est passée s'affichent. **/
async function loadCMSPosts(container) {
    try {
        const response = await fetch('/data.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error("Fichier data.json non généré ou introuvable");
        const data = await response.json();

        const posts = (data.blog || [])
            .filter(p => p.url && isPublished(p))
            .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

        if (!posts.length) {
            container.innerHTML = `<p class="text-slate-400 text-center md:col-span-3 py-10">Nos premiers articles arrivent bientôt.</p>`;
            return;
        }
        displayPosts(container, posts);
    } catch (error) {
        console.warn("Récupération des articles impossible :", error);
        container.innerHTML = `<p class="text-slate-400 text-center md:col-span-3 py-10">Nos articles sont momentanément indisponibles.</p>`;
    }
}

function displayPosts(container, posts) {
    container.innerHTML = posts.map(post => `
            <a href="${esc(post.url)}" class="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition group flex flex-col">
                <div class="h-52 bg-slate-200 overflow-hidden">
                    <img src="${esc(post.image)}" alt="" width="800" height="416" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" onerror="this.style.visibility='hidden'">
                </div>
                <div class="p-8 flex flex-col flex-1">
                    ${post.tag ? `<span class="self-start bg-sky-50 text-sky-700 text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-wide mb-4">${esc(post.tag)}</span>` : ''}
                    <h3 class="font-bold text-xl mb-3 text-slate-900" style="font-family:inherit">${esc(post.title)}</h3>
                    <p class="text-slate-500 text-sm mb-6">${esc(post.desc)}</p>
                    <span class="mt-auto text-sky-600 font-bold text-sm flex items-center gap-2 group-hover:gap-3 transition-all">
                        Lire l'article ${icon('arrow-right', 'text-xs')}
                    </span>
                </div>
            </a>`).join('');
}

/** Fonction de chargement des Flyers via data.json **/
async function loadCMSFlyers(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
        const response = await fetch('/data.json', { cache: 'no-cache' });
        
        if (!response.ok) throw new Error();

        const data = await response.json();

        if (!data.flyers || data.flyers.length === 0) {
            container.innerHTML = `<p class="text-slate-400 text-center w-full py-10">Aucune promotion active pour le moment.</p>`;
            return;
        }

        const flyers = (data.flyers || []).filter(isPublished);

        if (flyers.length === 0) {
            container.innerHTML = `<p class="text-slate-400 text-center w-full py-10">Aucune promotion active pour le moment.</p>`;
            return;
        }

        // TRI : Du plus récent au plus ancien basé sur le champ "date" du CMS
        flyers.sort((a, b) => (new Date(b.date || 0)) - (new Date(a.date || 0)));

        window._totalFlyers = flyers.length;

        window._flyers = flyers;
        // Affiche entière (object-contain, pas de rognage) + clic pour l'agrandir en plein écran.
        container.innerHTML = flyers.map((flyer, i) => `
                <div class="shrink-0 w-full md:w-1/3 p-4 text-center" style="flex: 0 0 auto;">
                    <button type="button" onclick="openFlyer(${i})" class="block w-full bg-white rounded-[2rem] p-6 shadow-sm hover:shadow-md transition text-center" aria-label="Agrandir l'affiche : ${esc(flyer.title)}">
                        <div class="aspect-[2/3] bg-slate-50 rounded-2xl overflow-hidden mb-4">
                            <img src="${esc(flyer.image)}" class="w-full h-full object-contain" alt="${esc(flyer.title)}" width="853" height="1280" loading="lazy">
                        </div>
                        <h3 class="font-bold text-lg text-slate-800 leading-snug line-clamp-2 min-h-[3.5rem]" style="font-family:inherit" title="${esc(flyer.title)}">${esc(flyer.title)}</h3>
                        <span class="text-sky-600 text-xs font-bold">Agrandir l'affiche</span>
                    </button>
                </div>`).join('');

    } catch (error) {
        console.warn("Impossible de charger les flyers :", error);
        container.innerHTML = `<p class="text-slate-400 text-center w-full py-10">Nos actualités sont momentanément indisponibles.</p>`;
    }
}

/** NAVIGATION SLIDERS **/
let gIdx = 0, galleryTimer = null, baTimer = null;
function slideGallery(dir, manual) {
    if (manual && galleryTimer) { clearInterval(galleryTimer); galleryTimer = null; }
    const track = document.getElementById('gallery-slider');
    if(!track) return;
    gIdx = (gIdx + dir + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    track.style.transform = `translateX(-${gIdx * 100}%)`;
}

let flyIdx = 0;
function slideFlyers(dir) {
    const track = document.getElementById('flyers-slider');
    const total = window._totalFlyers || 0;
    if (!track || total === 0 || !track.children.length) return;

    const isDesktop = window.innerWidth >= 768;
    const visibleCount = isDesktop ? 3 : 1;
    const maxSteps = Math.max(1, total - visibleCount + 1);

    flyIdx = (flyIdx + dir + maxSteps) % maxSteps;

    // Le pas doit inclure le gap entre cartes (gap-4), sinon translateX en %
    // (basé sur la largeur de la piste, gap exclu) dérive au fil des clics.
    const cardWidth = track.children[0].getBoundingClientRect().width;
    const gapPx = parseFloat(getComputedStyle(track).columnGap) || 0;
    const moveAmount = flyIdx * (cardWidth + gapPx);
    track.style.transform = `translateX(-${moveAmount}px)`;
}

let baIdx = 0;
function slideBA(dir, manual) {
    if (manual && baTimer) { clearInterval(baTimer); baTimer = null; }
    const track = document.getElementById('before-after-slider');
    if(!track) return;
    baIdx = (baIdx + dir + BEFORE_AFTER.length) % BEFORE_AFTER.length;
    track.style.transform = `translateX(-${baIdx * 100}%)`;
}

/** MODALS **/
function openModal() { document.getElementById('modal-rdv')?.classList.replace('hidden', 'flex'); }
function closeModal() { document.getElementById('modal-rdv')?.classList.replace('flex', 'hidden'); }

function openFlyer(i) {
    const flyer = (window._flyers || [])[i];
    if (!flyer) return;
    const img = document.getElementById('flyer-modal-img');
    img.src = flyer.image; img.alt = flyer.title || '';
    document.getElementById('flyer-modal-title').textContent = flyer.title || '';
    document.getElementById('modal-flyer').classList.replace('hidden', 'flex');
    document.body.style.overflow = 'hidden';
}

function closeFlyer() {
    const m = document.getElementById('modal-flyer');
    if (!m || m.classList.contains('hidden')) return;
    m.classList.replace('flex', 'hidden');
    document.body.style.overflow = '';
}

/** URGENCE **/
function openUrgence() {
    document.getElementById('modal-urgence').classList.replace('hidden', 'flex');
    document.body.style.overflow = 'hidden';
}

function closeUrgence() {
    document.getElementById('modal-urgence').classList.replace('flex', 'hidden');
    document.body.style.overflow = '';
}

function envoyerUrgence() {
    const name = document.getElementById('u-name').value.trim() || 'Patient';
    const type = document.getElementById('u-type').value;
    
    // Sécurité additionnelle pour le motif d'urgence
    if (!type || type === "") {
        alert("Veuillez sélectionner le type d'urgence.");
        return;
    }

    const text = `🚨 *URGENCE DENTAIRE*\n\nBonjour Dr Patrick FOUENANG,\n\nJe suis *${name}* et j'ai besoin d'une consultation urgente.\n\n*Motif :* ${type}\n\nMerci de me rappeler dès que possible.`;
    window.open(`https://wa.me/237699485207?text=${encodeURIComponent(text)}`, '_blank');
    closeUrgence();
}