<!-- guide-revision: mission-first-v1 -->

# Ajouter des agents personnalisés ciblés

Les agents personnalisés regroupent un rôle ou un ensemble d’instructions réutilisable. Donnez-leur une responsabilité étroite et un résultat clair plutôt que de dupliquer tout le processus d’implémentation.

## Définir le rôle

Décrivez les entrées qu’il peut examiner, le travail qu’il doit accomplir et les preuves qu’il doit rendre. Séparez les faits du projet des instructions, et gardez les références rattachées au bon dépôt.

**Agents ▸ Catalogue** liste les rôles de base définis par Core et vos agents personnalisés, nommés `custom-*`. Les agents personnalisés sont des fichiers de votre dépôt (`.claude/agents/custom-*.md`) : en committer un le partage avec votre équipe ; leur modèle se configure par projet dans les profils. Utilisez le catalogue pris en charge et la configuration du fournisseur. La disponibilité et l’invocation diffèrent selon les fournisseurs ; un fichier Markdown seul ne prouve pas qu’un rôle a été installé ou appelé.

## Tester un passage de relais utile

Essayez le rôle sur une tâche bornée et examinez son résultat. Par exemple, un relecteur de contrats peut comparer un changement d’API avec son usage côté client et renvoyer des incompatibilités précises. Il ne doit pas marquer une spec entière comme terminée à partir d’un simple résumé.

Utilisez les [loops personnalisés](/docs/pipeline-the-loop-builder) pour relier le rôle à des vérifications déterministes et à des conditions de poursuite explicites.
