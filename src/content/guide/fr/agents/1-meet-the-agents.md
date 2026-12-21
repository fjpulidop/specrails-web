<!-- guide-revision: mission-first-v1 -->

# Sous-agents {#sub-agents}

Certains fournisseurs répartissent une tâche entre des sous-agents qui travaillent en parallèle. Ils sont activés par défaut, et chacun s'ajoute au coût. Désactivez-les dans **Paramètres du projet ▸ Sous-agents**, ou choisissez-y, sous **Exécuter les sous-agents avec**, un autre fournisseur et un autre modèle pour eux.

Desktop détecte les CLI installés, comme Claude Code et Codex. Les options varient selon la tâche. Pour les sous-agents, utilisez le fournisseur de la mission ou choisissez Claude ou Codex dans les paramètres du projet. La liste affiche les fournisseurs détectés et conserve votre choix enregistré.

## Voir ce qu'une mission consomme

**Consommation**, à côté de la zone de message, montre les tokens et le coût de la mission, par agent : l'agent principal et ses sous-agents. Elle vous prévient quand la conversation remplit la plus grande partie de la fenêtre de contexte de l'agent. Quand elle est presque pleine, `/compact` (ou **Repartir de zéro avec un résumé**) démarre une nouvelle session qui ne connaît qu'un résumé de la mission. Votre historique reste.

## Connecteurs

Les missions peuvent utiliser les connecteurs et les serveurs MCP que vous avez configurés dans Claude ou Codex. Ils démarrent activés, et certains ajoutent des milliers de tokens à chaque requête. **Paramètres ▸ Fournisseurs d'IA ▸ Connecteurs dans les missions** les liste : désactivez ceux dont vous n'avez pas besoin. **Mesurer les tailles** estime ce que chacun ajoute.

[Travailler avec plusieurs missions](4-custom-agents-catalog.md)
