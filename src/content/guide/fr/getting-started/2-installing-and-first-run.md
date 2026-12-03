<!-- guide-revision: mission-first-v1 -->

# Installer et connecter votre fournisseur

Installez Specrails, vérifiez ses prérequis et connectez-vous au fournisseur que vous comptez utiliser avant de demander à un agent de travailler.

## Choisir l’application

Téléchargez un installateur pour votre machine depuis la [page de téléchargement](/download), qui liste les installateurs publiés sur [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest). Vérifiez les artefacts et les exigences de cette version : les builds natifs ciblent macOS Apple Silicon et Windows x64/ARM64. Un installateur disponible ne garantit pas que chaque fonctionnalité de la plateforme se comporte de façon identique.

La distribution npm sert Specrails dans un navigateur et nécessite Node.js 20.19+, Git et une CLI de fournisseur authentifiée :

```sh
npm install -g specrails-desktop
specrails-desktop start
```

Ouvrez `http://127.0.0.1:4200`. Cela n’installe pas l’application native et n’active pas les fenêtres de mission natives séparées. Évitez d’exécuter les deux distributions sur le même port.

Dans les deux cas, Desktop est le seul logiciel Specrails que vous installez. L’application native inclut Specrails Core, son moteur ; la distribution npm télécharge elle-même la version de Core correspondante lorsqu’elle prépare un projet.

## Terminer la configuration

Installez et authentifiez au moins un fournisseur pris en charge avec sa propre CLI. Dans Specrails, vérifiez la disponibilité du fournisseur et ajoutez votre projet. Desktop utilise ensuite Core pour préparer les fichiers de workflow dans votre dépôt : il n’y a ni paquet Core séparé à installer ni commande à lancer, et Core n’inclut pas d’abonnement à un modèle.

Si la configuration signale un runtime manquant ou une mise à jour en attente, résolvez cet état dans Desktop avant de lancer des implémentations. **Paramètres de Desktop → Mises à jour → Specrails Core** affiche la version de Core utilisée et propose **Terminer la mise à jour** après une mise à jour interrompue ; n’essayez pas d’installer Core à la main. Conservez l’erreur signalée : une vue vide ne prouve pas que vos projets ont été supprimés.

Ensuite : [ajoutez votre projet](/docs/getting-started-adding-your-first-project).
