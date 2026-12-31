# Kit d'indexation Google / Bing — AHOTON SERVICES

Site : https://ahotonservices-26.vercel.app
Sitemap : https://ahotonservices-26.vercel.app/sitemap.xml
Robots : https://ahotonservices-26.vercel.app/robots.txt
Pages indexables : `/` (accueil), `/mentions-legales`, `/confidentialite`
Page /admin : volontairement en `noindex` (ne doit pas apparaître dans Google).

---

## 1) Google Search Console (à faire avec TON compte Google)

1. Ouvre https://search.google.com/search-console
2. « Ajouter une propriété » → type « Préfixe d’URL » → colle `https://ahotonservices-26.vercel.app/` → Continuer.
3. Vérification via balise HTML (méthode la plus simple) :
   - Google te donne un code du type `google-site-verification=XXXX`.
   - Envoie-moi ce code : je l’ajoute au site et je te préviens quand c’est en ligne (quelques minutes).
   - Alternative : vérification par fichier ou DNS si tu préfères (dis-le-moi).
4. Une fois la propriété vérifiée :
   - Menu « Sitemaps » → champ « Saisissez l’URL du sitemap » → colle `sitemap.xml` → Envoyer.
   - Menu « Inspection de l’URL » en haut → colle `https://ahotonservices-26.vercel.app/` → Entrée → « Demander une indexation ».

## 2) Bing Webmaster Tools (même démarche, compte Microsoft)

1. Ouvre https://www.bing.com/webmasters
2. « Ajouter un site » → `https://ahotonservices-26.vercel.app/`.
3. Soumets le sitemap : « Sitemaps » → `https://ahotonservices-26.vercel.app/sitemap.xml`.
   (Bing alimente aussi DuckDuckGo, Ecosia et Copilot.)

## 3) Fiche d’établissement Google (visibilité locale — très importante)

1. Ouvre https://business.google.com → « Ajouter un établissement ».
2. Nom : **AHOTON SERVICES**
3. Catégorie principale : « Service de nettoyage » (ou « Agence de placement de personnel » selon ce que Google propose)
4. Adresse : Gbodjè, Abomey-Calavi, Bénin
5. Téléphone : +229 01 53 53 20 05
6. Site web : https://ahotonservices-26.vercel.app
7. Description (copie-colle) : « AHOTON SERVICES à Gbodjè, Abomey-Calavi (Bénin) : entretien et nettoyage de locaux et domiciles, recrutement et formation du personnel en entreprise et à domicile. Six pôles de services : rénovation, froid et climatisation, BTP, transport, santé, services. Devis via assistant en ligne et WhatsApp. »
8. Horaires : à compléter selon tes heures réelles.

## 4) Vérifier que tout marche (après quelques jours)

- Dans Google : tape `site:ahoton-services.vercel.app` → les 3 pages doivent apparaître.
- Dans Search Console : « Couverture » / « Pages » ne doit montrer aucune erreur d’indexation bloquante.

## Délais réalistes

- Indexation initiale : de quelques heures à ~2 semaines après la demande.
- Apparition sur les requêtes (« nettoyage Abomey-Calavi », « recrutement personnel Bénin »…) : plusieurs semaines, selon la concurrence locale.
- La fiche Google (étape 3) donne souvent les premiers résultats locaux bien avant le référencement organique.

---

Ce que je peux faire pour toi dès que tu me donnes le code de vérification Google :
ajouter la balise au site, rebuild, te confirmer le déploiement.
