# Slunce v duši zvuky — Sun in the Soul Sounds

**PIPAP DEV**

Klidná bilingvní (CZ / EN) meditační zvuková aplikace vytvořená pro každodenní ztišení, vědomé dýchání a nerušený odpočinek. Veškeré zvuky vznikají přímo v prohlížeči pomocí **Web Audio API**, takže aplikace nevyžaduje externí zvukové soubory ani API klíče a funguje plně offline.

A calm bilingual (CZ / EN) meditation soundscape web app designed for mindful breathing and unhurried rest. All audio is synthesized in-browser via the **Web Audio API** with zero external audio files or API keys, working seamlessly offline.

---

## Funkce / Features

- **5 procedurálních zvukových kanálů / 5 procedural sound channels**:
  - **Dech / Breath**: Harmonický tón synchronizovaný s cyklem **4 – 4 – 6 s** (Nádech 4 s · Zadržet 4 s · Výdech 6 s) a plynulou animací dýchacího slunce.
  - **Déšť / Rain**: Dvouvrstvý filtrovaný růžový šum napodobující měkký déšť.
  - **Moře / Sea**: Pomalé organické vlny z hnědého a růžového šumu s nízkofrekvenční modulací.
  - **Les / Forest**: Lehký vánek v korunách stromů s jemnými, nepravidelnými ptačími hlásky.
  - **Zvony / Bells**: Harmonická tibetská mísa znějící v klidných intervalech.
- **Mixér a rychlé předvolby / Mixer & Quick Presets**:
  - Nezávislé ovládání přehrávání a hlasitosti každého kanálu, celková hlasitost a tlačítko *Zastavit vše / Stop all* s plynulým nájezdem i dozněním bez lupání.
  - Jednodotykové kombinace: *Ranní klid / Morning calm*, *Déšť v lese / Rain in forest*, *U moře / By the sea*.
- **Časovač meditace / Meditation Timer**:
  - Předvolby 5, 10, 15, 20, 30 minut + vlastní minuty (1–180 min).
  - Výpočet zbývajícího času podle časových razítek (přesný i při uspání nebo přepnutí karty prohlížeče).
  - Kruhový indikátor kolem slunečního kruhu a jemné gongové zakončení s klidnou zprávou.
- **Bilingvní rozhraní / Bilingual UI**:
  - Okamžité přepínání **CZ | EN** s uložením volby do `localStorage`.
- **Mobilní ergonomie a přístupnost / Mobile & Accessibility**:
  - Navrženo pro vysoký displej (optimalizováno pro Samsung Galaxy S24 Ultra, bezpečné zóny `env(safe-area-inset-*)`, velké dotykové plochy ≥ 44 px), plně responzivní na tabletu i desktopu.
  - Podpora `prefers-reduced-motion`, viditelné fokusy klávesnice, `aria-label` popisky, bez fotosenzitivního blikání.

---

## Lokální spuštění a sestavení / Run & Build Locally

```bash
npm install
npm run dev      # Spustí vývojový server na portu 3000 / Starts dev server on port 3000
npm run lint     # Kontrola typů TypeScript / TypeScript check
npm run build    # Sestavení statické produkční verze do dist/ / Static build into dist/
```

Testy čisté aplikační logiky:

```bash
npx --yes tsx --test src/core/meditationLogic.test.ts
```

---

## PWA a offline režim / PWA & Offline Notes

- Aplikace používá `vite-plugin-pwa` s automaticky generovaným `manifest.webmanifest`, ikonami (`192x192`, `512x512`, `maskable`, `apple-touch-icon.png`) a Workbox service workerem pro offline cachování všech statických zdrojů i písem.
- V podporovaných prohlížečích (Chrome / Android / Edge) je přímo v hlavičce dostupné tlačítko instalace; na iOS Safari zobrazí stručný návod pro *Přidat na plochu*.

---

## Nasazení / Deployment (GitHub Pages & Vercel)

- **Relativní cesty (`base: './'`)**: Konfigurace `vite.config.ts` používá relativní `base: './'`, takže statický výstup ve složce `dist/` funguje jak na kořenové doméně (Vercel, AI Studio), tak v podadresáři repozitáře (GitHub Pages `https://<user>.github.io/<repo>/`).
- **GitHub Pages**: Přiložený workflow `.github/workflows/deploy-pages.yml` při pushi do větve `main` automaticky sestaví aplikaci a publikuje `dist/` přes GitHub Actions Pages. V nastavení repozitáře stačí v *Settings → Pages → Source* vybrat **GitHub Actions**.
- **Vercel**: Přiložený `vercel.json` nastavuje statický build (`npm run build`, výstup `dist/`). Stačí repozitář importovat do Vercelu.
