<!-- guide-revision: mission-first-v1 -->

# Créer une spec avec Quick ou Raw

**Intent** est le premier mode, celui par défaut, d’Ajouter une spec : décrivez le problème et appuyez sur **Écrire l’intent et une spec**, et une seule passe rédige l’[intent](/docs/missions-intent-mode) et la spec qui en découle. Quick, Explore et Raw restent disponibles lorsque vous préférez une autre voie.

Quick transforme une demande ciblée en un brouillon que vous pouvez examiner. Raw vous permet de saisir directement la spécification, sans appel à un modèle de rédaction.

## Partir d’un résultat observable

Ouvrez Ajouter une spec dans le projet actif. En mode Quick, décrivez qui a besoin du changement, ce qui doit se passer et comment vous le vérifierez. Ajoutez les contraintes pertinentes et choisissez les dépôts cibles. Envoyez la demande et attendez le brouillon ; un petit toast affiche le temps écoulé et propose **Voir** quand il est prêt.

Par défaut, Quick rédige à partir de votre seule description. Le curseur de contexte lui permet de lire d’abord vos specs existantes, vos specs OpenSpec ou tout le code ; c’est plus long, mais la spec s’appuie alors sur le vrai code. Joignez des maquettes ou des briefs quand ils aident. **Enrichir avec le Contract Layer** ajoute des noms exacts, des formes de données, des invariants et les fichiers à toucher ; l’option est désactivée par défaut et mémorisée par projet.

Vérifiez son titre, sa description, ses critères d’acceptation et son périmètre de dépôts. Corrigez les hypothèses inventées avant d’enregistrer. Les erreurs de génération laissent une action pour réessayer ; ce ne sont pas des enregistrements réussis.

## Séparer la création de l’exécution

Enregistrer ajoute la spec au backlog partagé. Lancer une implémentation est une action distincte, qui sélectionne le loop et les paramètres d’exécution. Le périmètre enregistré devient la référence de l’exécution.

Si la demande comporte des choix de conception non résolus, poursuivez dans [Explore](/docs/specs-add-spec-explore-mode). Si vous disposez déjà d’un contrat convenu, collez-le dans Raw et examinez les mêmes champs.
