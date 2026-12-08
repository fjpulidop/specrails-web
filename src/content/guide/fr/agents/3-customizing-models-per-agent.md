<!-- guide-revision: mission-first-v1 -->

# Ajuster les modèles sans perdre le contrat

L’ajustement des modèles doit améliorer une étape connue de votre processus tout en laissant intactes la spec et les obligations de vérification.

## Faire un changement borné

Ouvrez les paramètres de modèle disponibles pour le fournisseur, le rail ou le rôle que vous voulez modifier. Dans un profil, chaque agent de la chaîne a un champ de modèle (pour Claude, des alias comme `opus`, `sonnet` et `haiku`) ; laissez-le vide pour utiliser le modèle par défaut du rôle. Une bonne pratique consiste à **Dupliquer** le profil `default` en, par exemple, `fast` et `max`, puis à ne changer que les modèles voulus. Utilisez des identifiants et des valeurs d’effort pris en charge. Si l’interface ne propose pas une capacité, ne supposez pas qu’ajouter une valeur au nom similaire dans un prompt l’active.

Vérifiez quelle portée le paramètre affecte : une conversation, une étape d’exécution ou le profil de rôles d’un fournisseur. Enregistrez le changement et examinez la configuration effective lors de l’exécution suivante.

## Réévaluer la qualité et l’usage

Comparez le diff réel, la vérification et le nombre de relances. Conservez une revue plus exigeante lorsque la tâche touche du code peu familier ou des contrats entre dépôts. Le suivi des coûts varie selon le fournisseur : un usage indisponible ne doit pas être traité comme nul.

Une mise à jour du runtime peut changer les capacités disponibles. Résolvez les erreurs de configuration ou de compatibilité avant d’utiliser les nouveaux paramètres dans un projet de production.
