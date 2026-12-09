<p align="center">
  <img src="public/brand/logo.svg" alt="Takween Design" width="360" />
</p>

<p align="center">
  Site vitrine du studio de design <strong>Takween Design</strong>.<br />
  Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lenis
</p>

<p align="center">
  <a href="https://takween-design.com"><strong>Voir le site en ligne</strong></a>
</p>

---

## Aperçu

![Accueil](docs/screenshots/01-hero.png)

| À propos | Services |
| --- | --- |
| ![À propos](docs/screenshots/02-about.png) | ![Services](docs/screenshots/03-services.png) |

| Portfolio (défilement horizontal) | Détail d'un projet |
| --- | --- |
| ![Portfolio](docs/screenshots/04-work.png) | ![Détail projet](docs/screenshots/10-project-dialog.png) |

| Pourquoi Takween | Appel à l'action |
| --- | --- |
| ![Pourquoi Takween](docs/screenshots/06-why.png) | ![Appel à l'action](docs/screenshots/07-cta.png) |

| Contact | Pied de page |
| --- | --- |
| ![Contact](docs/screenshots/08-contact.png) | ![Pied de page](docs/screenshots/09-footer.png) |

### Mobile

| Accueil | Menu | Services | Portfolio |
| --- | --- | --- | --- |
| <img src="docs/screenshots/m-01-hero.png" width="200" alt="Accueil mobile" /> | <img src="docs/screenshots/m-02-menu.png" width="200" alt="Menu mobile" /> | <img src="docs/screenshots/m-03-services.png" width="200" alt="Services mobile" /> | <img src="docs/screenshots/m-04-work.png" width="200" alt="Portfolio mobile" /> |

## Déploiement

Le site est hébergé sur Vercel (projet `takween-design`) et relié à ce dépôt : chaque push sur `main` déclenche un déploiement en production.

Domaine officiel : **takween-design.com** (Namecheap, DNS `A @` et `A www` → `76.76.21.21`). `www` et l'ancienne adresse `*.vercel.app` redirigent vers lui (voir `next.config.ts`).

## Lancer le projet

```bash
npm install
npm run dev                 # http://localhost:3000
npm run build && npm start  # version de production
```

## Identité visuelle

- **Logo** : logotype vectoriel reconstruit à partir des polices du logo d'origine (Segoe UI Bold pour « Takween », Segoe Script Bold pour « Design »).
  - `public/brand/logo.svg` : turquoise, pour fonds clairs
  - `public/brand/logo-light.svg` : blanc, pour fonds sombres
  - `public/brand/logo-badge.svg` : blanc sur turquoise, la version d'origine

  Si le fichier source du logo existe, remplacez ces fichiers en gardant les mêmes noms.
- **Palette** : turquoise `#13ADB6` (couleur du logo), corail `#FF6B57`, soleil `#FFD166`, bleu nuit `#082029`, crème `#FAF7F1`. Les tokens sont dans `app/globals.css`.
- **Typographie** : Open Sans (équivalent web de Segoe UI) pour tout le texte, Kalam en accent manuscrit (`.accent-script`), en écho à « Design » dans le logo.

## Animations

- Rideau d'ouverture avec le logo, défilement fluide (Lenis), curseur personnalisé
- Hero : mot manuscrit qui change en boucle, soulignement dessiné, couleurs animées, parallaxe à la souris et au défilement
- Bandeaux de texte qui réagissent à la vitesse de défilement
- Texte révélé mot par mot, apparitions au défilement, boutons magnétiques
- Portfolio en défilement horizontal sur ordinateur, en cartes sur mobile
- Halo qui suit la souris sur les cartes « Pourquoi Takween »

Toutes les animations se désactivent quand le visiteur a activé `prefers-reduced-motion`.

## Avant la mise en ligne

Le contenu marqué `PLACEHOLDER` est un texte de départ, pas une information vérifiée sur l'entreprise. Il est à remplacer.

| Quoi | Où |
| --- | --- |
| Textes, services, coordonnées | `lib/content.ts` (chercher `PLACEHOLDER`) |
| Vrais projets : mettre `placeholder: false` et ajouter `image` | `projects` dans `lib/content.ts`, images dans `public/images/` |
| Témoignages authentiques (la section reste masquée tant que la liste est vide) | `testimonials` dans `lib/content.ts` |
| Réseaux sociaux (masqués tant que la liste est vide) | `site.socials` dans `lib/content.ts` |
| Politique de confidentialité | à créer : `app/privacy/page.tsx`, plus un lien dans le pied de page |

Les visuels du portfolio sont des maquettes originales marquées « Concept ». Ce ne sont pas des travaux clients.

## Formulaire de contact

`app/api/contact/route.ts` envoie les e-mails via [Resend](https://resend.com). Copiez `.env.example` vers `.env.local`, puis renseignez :

- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL` (domaine vérifié)
- `NEXT_PUBLIC_SITE_URL`

Sans ces variables, le formulaire affiche un message d'erreur honnête. Il ne simule jamais un envoi réussi.

L'anti-spam combine un champ piège, un temps de remplissage minimum et une limite d'envois par adresse IP.

## Structure

```
app/                   layout (polices, SEO, JSON-LD), page, api/contact, sitemap, robots, image OG
components/layout/     Header, Footer, Logo
components/sections/   Hero, About, Services, Portfolio, WhyUs, Testimonials, CallToAction, Contact
components/motion/     SmoothScroll, Cursor, Magnetic, VelocityMarquee, ScrollText
components/ui/         Button, Reveal, SectionHeading, ProjectCover, SampleTag
lib/                   content.ts (tous les textes), contact-schema.ts, utils.ts
docs/screenshots/      captures du README
```
