# Backlog de la refonte UI

Donner à Discord Package Explorer une interface sombre par défaut, avec des surfaces gris ardoise, un accent bleu-violet et des coins arrondis. S'inspirer de Bootstrap pour la grille, les espacements, les boutons et les cartes, et de Discord pour l'ambiance visuelle.

## Point de départ

- Next.js, React et Tailwind CSS. Les styles globaux sont dans `pages/styles/`.
- Le thème sombre est déjà activé par défaut dans `pages/_app.tsx` et le choix du thème est mémorisé dans le navigateur.
- L'accueil et l'import reposent sur `components/Upload.tsx`. Le tableau de bord et ses graphiques Highcharts sont dans `components/Data.tsx`. La démo permet de parcourir l'interface sans importer d'archive personnelle.

## P1 — Fondations et accueil

- [x] Configurer Node.js 24 pour le développement local, GitHub Actions, Docker et Netlify. Vérifier le build de production en local.
- [x] Mettre à jour React et React DOM vers 19, Tailwind CSS vers 4 et pnpm vers 12. Vérifier le thème sombre, les réglages d'import, la démo et l'import partiel dans le navigateur.
- [ ] Définir les couleurs de fond, de surface, de texte et de bordure, ainsi que l'accent bleu-violet. Fixer une échelle commune d'espacements et d'arrondis.
- [ ] Harmoniser les boutons, cartes et champs avec des variantes cohérentes pour les actions principales et secondaires. Prévoir les états de survol, de focus clavier et de désactivation.
- [x] Revoir l'en-tête et l'accueil. Mettre en avant l'import de l'archive Discord et garder la démo facile à trouver. Intégrer les liens et l'avis de confidentialité au flux de la page.
- [ ] Adapter la zone d'import aux petits écrans et rendre visibles les états de chargement, de progression et d'erreur.

## P2 — Tableau de bord et finitions

- [x] Revoir le haut du tableau de bord avec une barre d'actions bleu-violet et des cartes arrondies pour le compte, les émojis et les connexions. Masquer le graphique d'activité pour les exports sans messages.
- [ ] Appliquer la grille et les cartes aux statistiques. Adapter les graphiques au thème, y compris les axes, les légendes et les infobulles.
- [ ] Harmoniser les réglages, les fenêtres de dialogue, les notifications et les écrans de chargement.
- [ ] Étendre le thème aux pages secondaires, dont la confidentialité et la page 404.

## Compatibilité des exports Discord

Objectif du fork. Conserver les réglages d'import, les statistiques et les vues existantes pour les anciens exports. Permettre de consulter toutes les catégories présentes dans l'export d'exemple, même lorsqu'une catégorie demandée par l'ancien importeur est absente.

- [x] Première passe d'import partiel. Le ZIP d'exemple permet d'accéder au compte et aux serveurs sans `Messages/`. Les tests de l'importeur couvrent aussi un ZIP CSV ancien et un ZIP JSON avec messages.
- [ ] Détecter toutes les catégories présentes dans le ZIP et signaler les sections indisponibles dans les réglages et les résultats. Étendre la validation aux exports partiels sans `Account/user.json` lorsque d'autres sections sont exploitables.
- [ ] Utiliser les vues actuelles pour les données compatibles, notamment le compte et les serveurs. Ajouter une vue par catégorie pour consulter les données supplémentaires de `Account`, `Servers`, `Activity`, `Activities` et `Ads`, avec accès aux champs qui n'ont pas encore de vue dédiée. Détecter `Support_Tickets` et afficher un état vide pour l'exemple.
- [ ] Lire les événements JSONL de `modeling`, `reporting` et `tns` par lots pour les rendre consultables. Conserver les statistiques historiques d'`analytics` et calculer des statistiques pour les autres sources après avoir vérifié la signification de leurs événements.
- [ ] Vérifier l'import avec des archives de test anonymisées qui reproduisent un export ancien et l'export partiel sans Messages. Vérifier les choix d'import, les résultats historiques et l'accès aux nouvelles catégories. Tester aussi l'affichage des catégories absentes ou vides.
- [ ] Tester les statistiques avec des journaux JSONL, plusieurs fichiers d'analytics et un export sans analytics. Le dossier d'exemple contient `modeling`, `reporting` et `tns`. Vérifier la correspondance des événements avant d'utiliser une autre source pour les statistiques.
- [ ] Valider les chemins et le schéma des messages avec un export récent incluant `Messages/`. Tester aussi la détection du format par canal pour préserver la prise en charge des anciens CSV et des JSON.
- [ ] Comparer les autres écarts de structure avec un export récent plus complet ou la documentation Discord avant de les attribuer à un changement de format.

## Vérification

- [ ] Parcourir l'accueil, l'import avec une archive de test et la démo sur mobile et sur ordinateur.
- [ ] Vérifier le contraste, la navigation au clavier et la persistance du thème après rechargement. Vérifier aussi la lisibilité du thème clair existant.
- [ ] Confirmer que l'import et l'analyse des données continuent de fonctionner dans le navigateur.

## Décision à prendre

- [ ] Choisir entre reproduire les conventions visuelles de Bootstrap avec Tailwind, déjà présent dans le projet, ou intégrer Bootstrap si ses composants sont souhaités.
