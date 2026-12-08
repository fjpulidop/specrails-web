<!-- guide-revision: mission-first-v1 -->

# Lancer votre première mission

Commencez par le résultat que vous voulez, puis laissez la mission réunir assez de contexte du projet pour proposer un changement précis.

## Donner un brief utile à l’agent

Par exemple : « Ajoute la récupération de mot de passe à ce produit. Examine l’API et le frontend, propose les critères d’acceptation et attends la spec avant d’implémenter. » Mentionnez les contraintes, le comportement existant et la façon dont vous jugerez le résultat. Par défaut, l’agent vous interroge d’abord sur les utilisateurs, les limites et la façon de savoir que ça a marché, puis affiche une carte [Intent](/docs/missions-intent-mode) que vous validez. La puce **Partir d’un problème** de l’accueil des missions lance cet entretien.

Sélectionnez le projet voulu. Utilisez **#** pour désigner une spec et **@** pour le contexte du projet, comme des fichiers. Les suggestions de specs sont prioritaires, et les références restent à leur point d’insertion. Vérifiez l’étiquette du dépôt quand des noms de fichiers se répètent d’un dépôt à l’autre. Joignez les captures d’écran ou fichiers utiles ; n’incluez pas d’identifiants.

## De la conversation au travail

Une fois l’intent convenu, choisissez **Explorer** pour le construire avec l’agent dans une session Intent isolée, ou **Déléguer** pour que l’agent rédige la spec et la lance sur un rail. Relisez la spec proposée et son périmètre de dépôts ; l’agent vous remet une carte de lancement avec le rail, le moteur, le modèle et le loop déjà remplis, et rien ne s’exécute tant que vous n’appuyez pas sur **Lancer**. Suivez les étapes en direct et les cartes de livraison. Un modèle qui dit « terminé » ne remplace ni une vérification enregistrée ni votre décision de livraison.

Pendant que l’agent travaille, Envoyer met par défaut un autre message en file d’attente. Utilisez l’action d’orientation explicite du message en attente pour transmettre une correction sans arrêter l’invocation. **Arrêter** est une action distincte.

Ensuite : [orienter un agent en cours](/docs/missions-steering-and-receipts), puis [examiner la livraison](/docs/missions-review-and-delivery).
