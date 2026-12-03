<!-- guide-revision: mission-first-v1 -->

# Explorer les fichiers et leurs preuves

Fichiers est un explorateur et une surface d’observabilité. Servez-vous-en pour comprendre le code source et les changements enregistrés, pas comme éditeur de code.

## Partir du bon dépôt

Sélectionnez le dépôt, recherchez un chemin et ouvrez le fichier. Le même chemin dans un autre dépôt est une référence différente. Ajoutez les fichiers utiles à la mission pour que l’agent reçoive un contexte explicite.

Lisez le code source avec son explication. Les résumés décrivent le rôle visible, les responsabilités et les relations ; leur modèle, leur date de génération et leur fraîcheur vous aident à juger s’ils s’appliquent encore. Régénérez les explications obsolètes lorsque le code source change.

## Suivre le travail enregistré

L’historique de construction et la provenance relient un fichier aux jobs et aux diffs disponibles. Un diff enregistré décrit les preuves de ce job, pas nécessairement tous les changements jamais apportés au fichier. Un historique absent n’est pas la même chose qu’une erreur de chargement.

Un code source tronqué ou des preuves absentes limitent l’explication. Vérifiez le code réel et les fichiers liés avant d’accepter une relation déduite. Utilisez le [détail de l’exécution](/docs/pipeline-the-job-detail-view) pour le contexte plus large de l’implémentation et de la vérification.
