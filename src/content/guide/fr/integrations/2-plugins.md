<!-- guide-revision: mission-first-v1 -->

# Connecter les intégrations du projet

Les plugins relient Specrails à des outils et aux systèmes du projet, comme des aides à la navigation dans le code ou un fournisseur de tickets externe. Chaque projet décide des plugins qu’il utilise ; en installer un dans un projet ne touche jamais aux autres.

## Installer depuis le catalogue

Ouvrez **Plugins** depuis la barre latérale et choisissez le projet. Le catalogue ne contient que les plugins fournis avec l’application : il n’y a pas de registre distant ni de code tiers chargé à l’exécution. Chaque carte affiche son état (**Actif**, **Désactivé**, **Dégradé** ou **Orphelin**) et ce qu’il exige.

**Installer** affiche d’abord les **Fichiers qui seront modifiés** et les éventuels prérequis, puis installe avec une progression visible. Un plugin n’ajoute que ses propres entrées à la configuration MCP du fournisseur pour ce projet, ne réécrit jamais le fichier et revient en arrière s’il ne peut pas vérifier qu’il est en bon état. **Désinstaller** ne retire que ce qui appartient au plugin, et **Supprimer l'orphelin** nettoie les entrées laissées par un changement interrompu.

## Vérifier l’appartenance et les identifiants

Examinez la configuration requise par le plugin et utilisez le compte et la correspondance de projet prévus. Les identifiants et les règles d’accès appartiennent à cette intégration ; activer un plugin ne donne pas accès à toutes les ressources externes.

Avant qu’un rail s’exécute, Specrails donne à l’agent les outils des plugins installés et en bon état ; un plugin dégradé est ignoré pour cette exécution et le rail se lance quand même. Les missions reprennent aussi la configuration MCP du projet. Testez la connexion et examinez les données importées avant de vous y fier pour une implémentation. Conservez les identifiants externes pour que les mises à jour reviennent au bon système.

## Ajouter des dépôts sans scinder le backlog

Ajouter un autre dépôt ne crée pas un autre propriétaire d’intégration et ne fusionne pas un backlog étranger. Les specs peuvent cibler plusieurs dépôts tandis que l’intégration de tickets du projet reste partagée.

Si un plugin est indisponible ou signale une erreur, conservez l’erreur et évitez les écritures répétées qui pourraient créer des enregistrements en double. Consultez [Jira](/docs/integrations-jira-integration) pour la correspondance de projet et [MCP](/docs/integrations-mcp-server) pour les outils des agents.
