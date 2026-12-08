<!-- guide-revision: mission-first-v1 -->

# Donner aux exécutions l’environnement dont elles ont besoin

Certains projets ont besoin d’identifiants ou de fichiers locaux à l’exécution, par exemple un jeton pour un registre de paquets privé. Les rails et les loops s’exécutent dans des worktrees isolés : donnez-leur explicitement ce dont ils ont besoin au lieu de committer des secrets.

## Nommer les variables

Dans **Paramètres du projet ▸ Environnement**, ajoutez les **noms** des variables d’environnement dont vos exécutions ont besoin. Specrails ne stocke que les noms, jamais les valeurs. Au démarrage d’une exécution, il lit chaque nom dans l’environnement avec lequel l’application a été lancée ; une application ouverte depuis le Dock ou le Finder n’inclut pas les exports de votre profil de shell, donc Specrails lit aussi les noms manquants dans votre shell de connexion. Gardez la vraie valeur dans votre profil de shell, pas dans le dépôt.

Chaque nom affiche son état :

| État | Que faire |
| --- | --- |
| **Héritée** | Rien : l’application a été lancée avec elle |
| **Du shell de connexion** | Rien : Specrails l’a lue dans votre shell de connexion |
| **Non définie** | Ajoutez un `export` pour elle dans votre profil de shell |
| Délai du shell dépassé ou échec de lecture du shell | Accélérez ou corrigez le profil, ou lancez Specrails depuis un terminal |

Après avoir corrigé votre profil, choisissez **Vérifier à nouveau** ; aucun redémarrage n’est nécessaire. Une exécution qui démarre avec un nom non résolu démarre quand même, et son log nomme la variable une fois. Les valeurs ne sont jamais affichées dans l’application, les logs ni les outils MCP. Sous Windows, Specrails utilise uniquement l’environnement avec lequel il a été lancé.

## Copier les fichiers .env dans les exécutions

**Copier les fichiers .env de ce projet dans les exécutions** (désactivé par défaut) copie les fichiers `.env` ignorés de chaque dépôt dans le worktree de chaque exécution, pour que les tests qui en ont besoin puissent tourner. Les agents de ces exécutions peuvent lire les fichiers ; ils ne sont jamais commités ni affichés dans les revues.

## Respecter les règles existantes du projet

**Paramètres du projet ▸ Règles** liste les vérifications que votre projet exécute déjà (lint, vérification de types, tests, CI) et les règles écrites dans des fichiers comme `CLAUDE.md` ou `AGENTS.md`, classées en règles appliquées, automatisables (**Créer la spec** en transforme une en spec) et réservées aux humains, qui apparaissent sur chaque page de revue. **Commandes de vérification** définit les commandes qu’une exécution doit passer. Les deux exigent un Specrails Core qui les prend en charge ; d’ici là, le paramètre indique de mettre Core à jour.
