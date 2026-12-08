<!-- guide-revision: mission-first-v1 -->

# Les specs et le backlog partagé

Une spec est l’accord durable pour un changement. Elle donne à une implémentation plus qu’une demande de chat : un résultat, des limites et des preuves que vous pouvez examiner.

## Rendre le contrat utile

Décrivez le problème, le comportement attendu, les critères d’acceptation, les contraintes et les dépôts concernés. Incluez des exemples concrets et des cas d’échec. Indiquez ce qui sort du périmètre pour que l’agent distingue le travail nécessaire des idées voisines.

« Premium » décrit la profondeur du contrat et de l’expérience de rédaction, pas la garantie qu’un modèle l’implémentera correctement. Examinez les hypothèses générées et rendez chaque critère important observable.

## Organiser le tableau

Une spec passe par **Brouillon**, **À faire**, **En cours**, **En révision**, **Terminé** et **Annulé**, et porte une priorité de **Critique** à **Basse**. Le sélecteur de statut du tableau affiche chaque statut avec un compteur en direct, plus **Actives** (tout ce qui avance encore, par défaut) et **Tous**. Cherchez avec `/`, filtrez par étiquettes (et par epic, sprint ou statut Jira dans les projets connectés à Jira) et enregistrez la disposition comme vue nommée avec **Vues**.

Sélectionnez plusieurs specs (`x`, Ctrl/Cmd-clic ou Maj-clic) pour les déplacer, les étiqueter, les prioriser, les placer sur un rail, les lancer ou les supprimer ensemble. Supprimer, déplacer et réétiqueter se font immédiatement, avec un toast **Annuler** (ou **Cmd/Ctrl+Z**) ; une spec supprimée reste dans **Paramètres du projet ▸ Supprimés récemment** pendant 30 jours.

## Itérer avec des addenda

Quand une spec a déjà du travail derrière elle et que vous voulez aller plus loin, ajoutez un **addendum** au lieu de réécrire sa description : une courte note avec un type (demande de changement, retour de revue, clarification ou contrainte). Les addenda ouverts accompagnent le lancement suivant de la spec, si bien que l’exécution ne change que ce que vous avez demandé, et le dossier de revue indique pour chacun s’il a été appliqué, partiellement appliqué ou bloqué. Chaque spec peut aussi lister ce qu’elle laisse délibérément **Hors périmètre**.

L’onglet **Chronologie** de la spec raconte toute son histoire : modifications et addenda, missions, exécutions, événements de pull request et verdicts de revue, avec les coûts déclarés et estimés séparés. **Exporter la passation** l’écrit en Markdown ou en HTML.

## Garder un seul backlog

Les missions et le Tableau utilisent le même backlog de projet. Une spec sur plusieurs dépôts reste une seule spec avec une sélection explicite de dépôts ; elle n’est pas copiée dans des backlogs sans rapport. Une spec sans cette sélection utilise le dépôt principal.

Ajouter une spec s’ouvre en mode **Intent**, le mode par défaut : décrivez le problème, pas la solution, et Specrails rédige l’[intent](/docs/missions-intent-mode) et la spec qui en découle pour que vous les examiniez. Utilisez ensuite [Quick](/docs/specs-add-spec-quick-mode) pour une demande claire et ciblée, [Explore](/docs/specs-add-spec-explore-mode) pour lever les incertitudes, ou Raw pour rédiger le contrat vous-même. Relisez le brouillon avant de l’enregistrer et de le lancer.
