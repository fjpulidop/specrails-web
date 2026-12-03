<!-- guide-revision: mission-first-v1 -->

# Connecter les intégrations du projet

Les plugins relient Specrails aux systèmes du projet, comme les fournisseurs de tickets externes. Configurez-les pour le projet logique plutôt que séparément pour chaque dépôt.

## Vérifier l’appartenance et les identifiants

Ouvrez les paramètres d’intégration du projet et examinez la configuration requise par le plugin. Utilisez le compte et la correspondance de projet prévus. Les identifiants et les règles d’accès appartiennent à cette intégration ; activer un plugin ne donne pas accès à toutes les ressources externes.

Testez la connexion et examinez les données importées avant de vous y fier pour une implémentation. Conservez les identifiants externes pour que les mises à jour reviennent au bon système.

## Ajouter des dépôts sans scinder le backlog

Ajouter un autre dépôt ne crée pas un autre propriétaire d’intégration et ne fusionne pas un backlog étranger. Les specs peuvent cibler plusieurs dépôts tandis que l’intégration de tickets du projet reste partagée.

Si un plugin est indisponible ou signale une erreur, conservez l’erreur et évitez les écritures répétées qui pourraient créer des enregistrements en double. Consultez [Jira](/docs/integrations-jira-integration) pour la correspondance de projet et [MCP](/docs/integrations-mcp-server) pour les outils des agents.
