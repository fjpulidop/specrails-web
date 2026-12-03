<!-- guide-revision: mission-first-v1 -->

# Lancer votre première mission

Choisissez le projet, puis ouvrez une mission. Décrivez le résultat, les contraintes et une façon concrète de vérifier la réussite.

## Apporter le bon contexte

Ajoutez les fichiers utiles avec `@` et une spec avec `#`. Le sélecteur privilégie les specs et conserve la référence à sa position dans le message. Vérifiez le dépôt : deux fichiers portant le même chemin ne sont pas la même source.

Demandez une exploration si la solution reste incertaine ; l’agent peut aussi vous interroger et présenter un [Intent](/docs/missions-intent-mode). Relisez le brouillon et ses critères avant de lancer Implement ou un loop que vous avez ajouté. Une lecture d’un autre dépôt ne lui donne pas automatiquement un périmètre d’implémentation.

## Suivre le travail

Pendant un tour, Envoyer place le message en attente du tour suivant. Orienter transmet explicitement un message en attente à l’agent actif sans l’arrêter. La livraison dépend des capacités du fournisseur ; Arrêter reste une action distincte. Les doubles coches vertes exigent une preuve de lecture, pas simplement une réponse du modèle.

Ensuite : [orienter un agent en cours](/docs/missions-steering-and-receipts), puis [examiner la livraison](/docs/missions-review-and-delivery).
