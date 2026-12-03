<!-- guide-revision: mission-first-v1 -->

# Donner à l’agent des outils qui connaissent le projet

Specrails MCP expose des outils structurés pour le contexte du projet, les specs, les rails, les loops, les livraisons et l’observation. L’agent de mission les utilise pour piloter l’application avec un état enregistré.

## Connecter Claude Code ou Codex

Specrails MCP est activé par défaut. Ouvrez **Paramètres ▸ MCP** et cliquez sur **Connecter** à côté de Claude Code ou de Codex, ou lancez une commande dans un terminal :

```bash
specrails-desktop mcp connect --client claude   # ou codex
```

Specrails s’ajoute à la configuration du client, garde une sauvegarde du fichier, n’écrit aucun jeton d’accès et vérifie aussitôt la connexion. Le relancer est sans risque. Ouvrez ensuite une nouvelle session Claude Code ou Codex. **Copier la commande** affiche la commande du client si vous préférez la lancer vous-même. Pour les autres assistants, utilisez **Copier la configuration**.

Si quelque chose ne marche pas, lancez `specrails-desktop mcp doctor`. Il vérifie l’app, le fichier du jeton d’accès, le pont et le Node qui l’exécute, l’entrée de chaque client et une vraie connexion, puis donne la solution à chaque problème. Il ne change rien. Après une mise à jour de Node, cliquez de nouveau sur **Connecter** si votre assistant ne trouve plus Specrails.

## Réservé aux agents : connecter votre client

Quand une personne demande à un agent de se connecter, lisez le [guide de connexion MCP dédié](https://specrails.dev/for-agents/mcp.md). Il couvre la connexion en une commande, l’enregistrement manuel pour Claude Code et Codex, la vérification et le dépannage. La version web est du Markdown simple et ne nécessite pas JavaScript.

Gardez Specrails en marche. Aucun jeton n’a sa place dans la configuration du client. L’enregistrement seul ne prouve pas la connexion : terminez `initialize`, `tools/list` et un appel en lecture seule, par exemple `specrails_overview` avec `{"action":"app"}`.

## Garder des références bien délimitées

Un projet logique possède son backlog. Les identifiants de dépôt sélectionnent chaque racine de code, tandis qu’une spec ou une exécution coordonnée peut nommer plusieurs dépôts. Le même chemin de fichier dans deux dépôts n’est pas la même référence.

Préférez les outils coordonnés de rails et de loops pour une implémentation sur plusieurs dépôts. L’ancien lancement direct de jobs reste limité au dépôt principal et exige une sélection explicite dans un projet à plusieurs dépôts ; ce n’est pas un raccourci pour modifier n’importe quel dépôt secondaire.

## Piloter un Intent

Un agent peut mener tout un Intent par MCP. `intent_start` envoie son message comme premier tour. `intent_add_repository` ajoute un dépôt à l’Intent et `intent_launch_order` enregistre l’ordre entre les PR des dépôts. `intent_hand_off` et `intent_relaunch` acceptent `options.verifyInCi` pour laisser la vérification à la CI quand une vérification ne peut pas tourner ici. L’aperçu de la remise nomme les dépôts qui n’ont aucune vérification.

## Examiner le résultat de l’outil

La disponibilité d’un outil ne prouve pas qu’une action a réussi. Lisez les erreurs structurées et les identifiants renvoyés. Utilisez l’inventaire actuel du projet plutôt que de deviner un ID, un chemin ou une capacité de loop à partir d’une ancienne conversation.

La connexion de la mission active peut délivrer des [messages d’orientation](/docs/missions-steering-and-receipts) explicitement promus aux limites sûres entre outils quand la livraison native n’est pas disponible. Cela n’interrompt pas une opération déjà en cours.
