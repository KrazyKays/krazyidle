// Mode `?debug=1` : FPS, erreurs JS et bouton « Copier le rapport » par-dessus le jeu.
// Importé en premier par main.ts pour capter aussi les erreurs de démarrage. Sans effet sans le paramètre.
import { copyText, h } from './dom';
import { ajouterErreur, formaterRapport } from './rapport';

declare const __APP_VERSION__: string;
const MAX_ERREURS = 8;

function installer() {
  let erreurs: string[] = [];
  let images = 0;
  let debut = performance.now();
  const etat = h('pre', {}, `v${__APP_VERSION__}`);
  const bouton = h('button', { class: 'btn' }, 'Copier le rapport');
  const secours = h('textarea', { readonly: true, hidden: true }) as HTMLTextAreaElement;
  document.body.append(h('div', { id: 'debug' }, etat, bouton, secours));

  const noter = (message: string) => { erreurs = ajouterErreur(erreurs, message, MAX_ERREURS); };
  window.addEventListener('error', (e) => noter(`${e.message} (${e.filename}:${e.lineno})`));
  window.addEventListener('unhandledrejection', (e) => noter(`Promesse rejetée : ${String(e.reason)}`));

  const compter = () => { images++; requestAnimationFrame(compter); };
  requestAnimationFrame(compter);
  setInterval(() => {
    const t = performance.now();
    etat.textContent = [`v${__APP_VERSION__} · ${Math.round((images * 1000) / (t - debut))} FPS`, ...erreurs].join('\n');
    images = 0;
    debut = t;
  }, 500);

  bouton.addEventListener('click', async () => {
    const texte = formaterRapport({
      version: __APP_VERSION__,
      userAgent: navigator.userAgent,
      ecran: { largeur: innerWidth, hauteur: innerHeight, ratioPixels: devicePixelRatio },
      erreurs,
    });
    if (await copyText(texte)) {
      bouton.textContent = 'Copié !';
      setTimeout(() => { bouton.textContent = 'Copier le rapport'; }, 1500);
    } else {
      // Presse-papiers refusé : on montre le texte à copier à la main.
      secours.value = texte;
      secours.hidden = false;
      secours.select();
    }
  });
}

if (new URLSearchParams(location.search).get('debug') === '1') installer();
