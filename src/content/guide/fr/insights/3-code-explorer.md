<!-- guide-revision: mission-first-v1 -->

# Explorer les fichiers et leurs preuves

L’explorateur **Code**, et le panneau **Fichiers** d’une mission, sont des surfaces de lecture seule. Servez-vous-en pour comprendre le code source et les changements enregistrés, pas comme éditeur de code.

## Partir du bon dépôt

Sélectionnez le dépôt, recherchez un chemin et ouvrez le fichier. Par défaut, l’arborescence affiche les fichiers touchés par l’IA, marqués de puces de provenance qui les relient à la spec qui les a modifiés ; passez à tous les fichiers quand vous avez besoin de l’arborescence complète. Le même chemin dans un autre dépôt est une référence différente. Ajoutez les fichiers utiles à la mission pour que l’agent reçoive un contexte explicite.

Lisez le code source avec son explication. Un résumé en langage clair, au-dessus du code, décrit le rôle visible, les responsabilités et les relations ; leur modèle, leur date de génération et leur fraîcheur vous aident à juger s’ils s’appliquent encore. Régénérez les explications obsolètes lorsque le code source change. Les résumés et les explications de changements partagent une limite mensuelle, fixée dans **Paramètres ▸ Code**.

## Suivre le travail enregistré

L’historique de construction, sous le code, liste chaque spec et chaque job qui ont construit le fichier ; **Expliquer ce changement** rédige une courte explication d’un changement. La provenance fonctionne aussi dans l’autre sens : le détail d’une spec liste les fichiers qu’elle a touchés. Un diff enregistré décrit les preuves de ce job, pas nécessairement tous les changements jamais apportés au fichier. Un historique absent n’est pas la même chose qu’une erreur de chargement.

Un code source tronqué ou des preuves absentes limitent l’explication. Vérifiez le code réel et les fichiers liés avant d’accepter une relation déduite. Utilisez le [détail de l’exécution](/docs/pipeline-the-job-detail-view) pour le contexte plus large de l’implémentation et de la vérification.
