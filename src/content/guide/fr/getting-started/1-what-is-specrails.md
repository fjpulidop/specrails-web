<!-- guide-revision: mission-first-v1 -->

# Découvrir Specrails

Specrails est un espace de travail local pour transformer une idée en spec précise, en implémentation coordonnée et en livraison vérifiable. Commencez par une conversation de mission ; utilisez le Tableau lorsque vous voulez organiser le backlog et les voies d’exécution.

## Votre premier parcours

1. Installez l’application et connectez-vous à un fournisseur d’IA.
2. Essayez le [projet exemple](/docs/getting-started-try-the-sample-project), ou ajoutez votre propre projet et ses dépôts.
3. Ouvrez une mission et décrivez le problème. L’agent convient avec vous d’un [intent](/docs/missions-intent-mode) avant d’écrire une spec.
4. Explorez le changement avec l’agent, ou déléguez la spec à un rail et suivez ses preuves.
5. Examinez chaque dépôt concerné avant d’accepter sa livraison.

Une mission peut explorer, examiner des fichiers, piloter le navigateur et superviser des processus, en plus d’implémenter. Une spec consigne ce qui doit changer ; un loop définit comment le travail se déroule. Ce sont deux décisions distinctes.

## Ce qui s’exécute où

Specrails est une seule application. Desktop inclut son moteur, **Specrails Core** : quand vous ajoutez un projet, Desktop utilise Core pour préparer les fichiers de workflow dont votre fournisseur a besoin, et le loop intégré Implement s’appuie sur Core pour planifier, développer, vérifier et relire la modification avant de rendre le résultat à Desktop. Desktop gère tout le reste : missions, Tableau, worktrees, commits, pull requests et historique.

Desktop et Core passent par une CLI de code que vous installez et à laquelle vous vous connectez (Claude Code, Codex CLI, Gemini CLI ou Kimi Code), ou par un moteur local compatible OpenAI que vous connectez. Un historique de projet local ne signifie pas que les appels aux modèles restent sur votre machine : les appels au fournisseur et les intégrations configurées peuvent envoyer du contexte et entraîner des frais.

## Core est intégré à Desktop

Core n’est pas un produit à part. Vous ne l’installez pas, ne le lancez pas depuis un terminal et ne l’ajoutez pas à vos dépôts. Desktop en inclut une version testée ; **Paramètres de Desktop → Mises à jour → Specrails Core** affiche la version utilisée et applique les mises à jour de Core à tous vos projets. Voir les [mises à jour](/docs/settings-updates).

Cette documentation décrit le workflow actuel du produit. Vérifiez la version installée et les [notes de version](https://github.com/fjpulidop/specrails-desktop/releases) si une commande manque.

Continuez avec [l’installation](/docs/getting-started-installing-and-first-run) ou [votre première mission](/docs/missions-first-mission).
