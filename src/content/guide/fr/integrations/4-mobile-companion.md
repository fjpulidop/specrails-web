<!-- guide-revision: mission-first-v1 -->

# Continuer depuis Companion

Companion connecte votre téléphone ou votre tablette à un Desktop en cours d’exécution. La machine de bureau reste propriétaire des dépôts, des sessions de fournisseur et de l’exécution.

## Appairer avec le bon accès

Utilisez le parcours d’appairage mobile de Desktop et n’accordez que l’accès dont l’appareil a besoin. Le client mobile négocie les capacités disponibles plutôt que de supposer que chaque version de Desktop prend en charge les mêmes commandes.

L’accès aux missions exige actuellement une **autorisation sur tous les projets**. Le projet épinglé d’une mission est un contexte, pas une limite d’autorisation appliquée : un agent peut travailler sur plusieurs projets. Un appareil restreint garde l’accès autorisé aux Specs et aux Rails, mais ne reçoit ni les transcriptions ni les commandes de missions qui couvrent plusieurs projets.

## Suivre le travail pris en charge

Sur un Desktop compatible avec un accès complet, créez des missions avec leurs paramètres de fournisseur et d’autonomie, envoyez du texte, modifiez ou retirez des messages en attente, orientez et arrêtez. Examinez les processus en direct ou passés, leurs logs et leurs commandes d’arrêt sécurisées. Les noms de dépôt distinguent le périmètre ; les cartes de livraison sont en lecture seule et l’intégration reste dans Desktop. L’envoi de fichiers et les puces de référence structurées `@`/`#` ne font pas encore partie du compositeur mobile. Les serveurs plus anciens conservent leurs fonctionnalités de Tableau prises en charge au lieu de présenter des actions de mission indisponibles.

Après une reconnexion, attendez l’instantané actualisé avant d’interpréter un statut ou de répéter une commande. Les données de démonstration sont en lecture seule. L’appairage ne déplace pas l’exécution vers le téléphone, n’expose pas d’espace de travail public dans le cloud et ne rend pas disponible un ordinateur de bureau déconnecté.

## Connexion et confidentialité

L’appairage et la connexion peuvent utiliser des services de signalisation ; « local-first » ne veut pas dire qu’aucun trafic réseau ne quitte l’appareil. Gardez les identifiants d’appairage privés et révoquez les appareils que vous n’utilisez plus. Lisez les [informations de confidentialité](/privacy) sur les données de connexion et leur conservation.

## Specs, rails et fichiers

Parcourez le backlog partagé et les fichiers du projet avec les permissions accordées à votre appareil. Un Desktop compatible expose les commandes de lancement et d’arrêt des rails et des loops disponibles. Implement traite toutes les specs de ce rail en une seule exécution ; des rails distincts peuvent s’exécuter en parallèle. L’ancienne option Batch n’est plus proposée.
