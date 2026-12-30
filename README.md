# Discord Package Explorer

Explorez un export de données Discord dans votre navigateur. Le tableau de bord affiche le profil, les serveurs, les connexions et les statistiques disponibles dans l’archive.

## Démarrage local

Le projet utilise Node.js 24 et la version de pnpm 12 déclarée dans `package.json`. Avec nvm, lancez ces commandes à la racine du projet.

```sh
nvm install
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

Ouvrez [l’application locale](http://localhost:3000). Importez le ZIP fourni par Discord. Un export partiel fonctionne si la catégorie Account est incluse. Pour explorer l’interface avec des données fictives, ouvrez [la démo locale](http://localhost:3000/demo).

## Build et Docker

`pnpm build` génère le site statique dans `out/`. Pendant les retouches d’interface, laissez tourner `pnpm dev` pour voir les changements à l’enregistrement.

```sh
docker build -t discord-package-explorer .
docker run -p 3000:3000 discord-package-explorer
```

Les travaux en cours sont suivis dans le [backlog](BACKLOG.md).

## Crédits et licence

Ce fork dérive de [Discord Package par Peter Hanania](https://github.com/peterhanania/Discord-Package), lui-même issu du [projet Discord Data Package Explorer](https://github.com/Androz2091/discord-data-package-explorer). Voir la [licence du projet](LICENSE.md).
