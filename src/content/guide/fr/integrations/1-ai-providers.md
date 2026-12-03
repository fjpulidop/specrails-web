<!-- guide-revision: mission-first-v1 -->

# Connecter un fournisseur d’IA

Specrails coordonne votre CLI Claude ou Codex authentifiée, ou un moteur local compatible OpenAI que vous connectez dans **Paramètres ▸ Fournisseurs d'IA** (**Afficher les connexions aux fournisseurs**). L’installation du fournisseur, l’accès au compte et la facturation des modèles restent séparés de l’application.

## Connecter et vérifier

Installez la CLI souhaitée en suivant ses instructions officielles et connectez-vous avec le compte que vous comptez utiliser. Vérifiez la disponibilité dans Specrails, puis sélectionnez un modèle et des paramètres pris en charge pour la mission ou le rail.

Une détection réussie ne garantit ni le quota ni la disponibilité du réseau pour l’appel suivant. Résolvez les erreurs d’authentification et de compatibilité avant de relancer une implémentation.

## Comprendre la frontière

L’application conserve les données des projets en local, tandis que les requêtes aux modèles et les intégrations configurées peuvent envoyer du contexte en dehors de votre machine. Choisissez les références et les pièces jointes à fournir en gardant cela à l’esprit.

Les capacités diffèrent : les réglages de raisonnement, les réponses structurées, les sous-agents et l’orientation du tour actif ne sont pas interchangeables entre fournisseurs. Consultez les [paramètres d’exécution du fournisseur](/docs/pipeline-picking-an-engine-per-rail) et l’[orientation](/docs/missions-steering-and-receipts).
