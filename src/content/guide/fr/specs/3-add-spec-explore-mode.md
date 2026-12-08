<!-- guide-revision: mission-first-v1 -->

# Façonner une spec dans Explore

Explore associe une conversation à un brouillon en direct. Utilisez-le lorsque la demande nécessite une investigation ou des décisions avant l’implémentation.

## Lever les incertitudes

Avant que l’agent réponde, choisissez quelle part du projet il peut voir : **Minimal** (votre message seulement), **Léger** (plus vos specs), **Standard** (plus les specs OpenSpec), **Riche** (accès en lecture au code), **Max** (Riche plus une passe Contract Layer) ou **Desktop** (Max plus les serveurs MCP du projet et ceux que vous avez approuvés). Chaque niveau coûte davantage. **Réglages fins** ajuste les options à la main.

Décrivez le résultat et fournissez les références de projet pertinentes. Demandez à l’agent d’examiner le comportement existant, d’identifier les contraintes et de comparer des options concrètes. Répondez aux questions qui changent la conception ; évitez d’accepter un long brouillon sans lire ses hypothèses.

Le brouillon peut évoluer pendant la conversation. Examinez ses critères d’acceptation, ses dépendances et ses dépôts cibles après chaque changement important. Du contexte provenant d’un autre dépôt ne donne pas automatiquement la permission de le modifier.

## Enregistrer un brouillon cohérent

Lorsque le contrat est prêt, choisissez **Créer la spec** (ou **Mettre à jour la spec** quand vous affinez une spec existante). **Vérifier** montre d’abord la spec proposée face à l’originale. **Enregistrer comme brouillon** garde la conversation sous forme de spec brouillon que vous pourrez rouvrir plus tard avec **Continuer l'édition** ; réduire la fenêtre la range dans le dock sans rien perdre. Rouvrir ou poursuivre un brouillon doit préserver ses champs plutôt que de supprimer silencieusement la sélection de dépôts.

Si une demande importante est découpée en specs plus petites ou planifiée en jalons, examinez le périmètre et les dépendances de chaque spec enfant. Le périmètre du parent est un point de départ, pas la preuve que chaque enfant a besoin de tous les dépôts. Choisissez ensuite un [loop d’implémentation](/docs/pipeline-rails-and-jobs).
