<!-- guide-revision: mission-first-v1 -->

# Connecter un fournisseur d’IA

Specrails coordonne une CLI de code que vous installez et à laquelle vous vous connectez (Claude Code, Codex CLI, Gemini CLI ou Kimi Code), ou un moteur local compatible OpenAI que vous connectez. L’installation du fournisseur, l’accès au compte et la facturation des modèles restent séparés de l’application.

## Connecter et vérifier

Installez la CLI souhaitée en suivant ses instructions officielles et connectez-vous avec le compte que vous comptez utiliser. Specrails détecte les CLI installées ; vérifiez leur disponibilité dans **Paramètres ▸ Fournisseurs d'IA**, puis sélectionnez un modèle et des paramètres pris en charge pour la mission ou le rail.

Une détection réussie ne garantit ni le quota ni la disponibilité du réseau pour l’appel suivant. Résolvez les erreurs d’authentification et de compatibilité avant de relancer une implémentation.

## Ajouter un moteur local

Pour travailler avec un modèle que vous hébergez vous-même, ouvrez **Paramètres ▸ Fournisseurs d'IA**, choisissez **Afficher les connexions aux fournisseurs** puis **Ajouter un moteur local**. Saisissez un identifiant et l’URL de base compatible OpenAI du serveur (par exemple `http://127.0.0.1:11434/v1`). Si le serveur demande une clé, saisissez uniquement le **nom** de la variable d’environnement qui la contient : Specrails ne stocke jamais la clé. **Tester la connexion** liste les modèles proposés par le serveur ; choisissez-en un par défaut et enregistrez. Le moteur est aussitôt disponible dans les rails, Ajouter une spec, les missions et le chat.

Réglez la **Fenêtre de contexte (tokens)** sur la taille réelle de votre serveur ; les missions en demandent une grande (64k tokens ou plus). Les petits modèles (7–14B) fonctionnent mieux avec la boucle d’agent compacte que sélectionne le préréglage pour petits modèles. Les tokens sont enregistrés, mais le coût reste inconnu tant que vous ne saisissez pas de tarifs, et il est alors signalé comme estimé. Les moteurs locaux ne prennent en charge ni les profils d’agents, ni les rôles personnalisés, ni les pièces jointes. La qualité dépend du modèle : essayez une session Explore avant de confier une implémentation complète à un nouveau modèle.

Une application ouverte depuis le Dock, le Finder ou le menu Démarrer n’hérite pas des exports de votre shell. Si la carte indique que la variable n’est pas définie dans le processus de l’application, définissez-la au niveau du système ou lancez l’application depuis un terminal qui la possède.

## Comprendre la frontière

L’application conserve les données des projets en local, tandis que les requêtes aux modèles et les intégrations configurées peuvent envoyer du contexte en dehors de votre machine. Choisissez les références et les pièces jointes à fournir en gardant cela à l’esprit.

Les capacités diffèrent : les réglages de raisonnement, les réponses structurées, les sous-agents et l’orientation du tour actif ne sont pas interchangeables entre fournisseurs. Consultez les [paramètres d’exécution du fournisseur](/docs/pipeline-picking-an-engine-per-rail), l’[orientation](/docs/missions-steering-and-receipts) et [les sous-agents et connecteurs dans les missions](/docs/integrations-agent-chat).
