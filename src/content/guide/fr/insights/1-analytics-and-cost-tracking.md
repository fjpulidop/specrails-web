<!-- guide-revision: mission-first-v1 -->

# Lire l’usage et les coûts avec honnêteté

L’usage vous aide à comprendre un workflow, mais les fournisseurs exposent des preuves différentes. Distinguez les valeurs déclarées, les estimations et les données indisponibles.

## Lire la page Analytics

La page **Analytics** d’un projet compte chaque appel d’IA de ce projet : rails, loops et jobs, rédaction de specs, résumés de fichiers, analyse d’échecs, ainsi que les tours de mission et d’Intent rattachés au projet. Les missions sans projet rattaché ne sont comptées que dans la vue de tous les projets. Chaque appel appartient à l’une des cinq catégories qui disent pourquoi il a été dépensé : **Implémentation**, **Missions**, **Specs**, **Code** et **Support**.

La page se lit du total de la période (avec l’évolution par rapport à la période précédente) vers la destination de l’argent, une chronologie quotidienne, les limites de dépense, les moteurs et les modèles, vos dix specs les plus coûteuses et la table brute des appels. Les filtres de période, de catégorie et de moteur sont conservés dans l’URL, si bien qu’une vue filtrée peut être mise en favori. **Exporter** télécharge un résumé ou les lignes brutes en CSV ou JSON, en respectant les filtres. Le coût propre d’une spec apparaît sous son titre et renvoie vers Analytics filtré sur elle. **Analytics de tous les projets**, dans la barre latérale, affiche tous les projets ensemble.

## Comparer ce qui est comparable

Examinez le fournisseur, le modèle, la durée, les tokens et le coût de l’exécution lorsqu’ils sont disponibles. Un montant indisponible ne signifie pas une exécution gratuite. Le coût estimé (pour les moteurs qui ne le déclarent pas) est signalé comme tel, et lorsque tous les moteurs sont sous abonnement, le total est une estimation en équivalent API, pas de l’argent facturé. Les abonnements des fournisseurs, les limites de compte et les frais d’outils externes sont distincts de l’historique local de Specrails.

Comparez des exécutions de périmètre et de critères d’acceptation similaires. Incluez les relances et le travail de revue : une première tentative peu coûteuse peut aboutir à un résultat final plus cher. Les exécutions en échec ou interrompues restent hors des moyennes de coût, mais comptent dans le total des exécutions et dans le taux d’échec.

## Fixer des limites de dépense

Tous les plafonds se modifient dans **Analytics ▸ Budget** : limites quotidiennes, hebdomadaires et mensuelles par projet et pour toute l’application, et un plafond souple par exécution qui met en pause et vous demande avant de dépasser un montant. Les jours et les semaines suivent votre heure locale. Quand une limite est atteinte, la file d’attente se met en pause, les rails refusent de se lancer et un loop en cours s’arrête entre deux étapes ; la liste À traiter propose **Relever le plafond**. Un loop retenu uniquement par la limite quotidienne reprend de lui-même quand la journée se réinitialise.

Le plafond par exécution est vérifié avant chaque étape d’IA, par rapport à ce que cette étape coûte habituellement ; une étape qui coûte bien plus que d’habitude peut donc tout de même le dépasser. Le panneau affiche aussi une projection de fin de mois et une simulation qui recalcule l’usage récent sur un autre modèle ; ce sont deux estimations. Avec un abonnement, il affiche des tours et des limites de forfait au lieu de dollars.

## Examiner une limite

Lisez l’erreur réelle de quota ou d’authentification du fournisseur. Les limites de compte peuvent être partagées entre applications et conversations. Ne relancez pas du travail à répétition pour tester si une limite a été réinitialisée : la barre d’état et **Paramètres ▸ Utilisation des abonnements** affichent chaque fenêtre et son heure de réinitialisation.

Utilisez l’identifiant de l’exécution et les diagnostics pertinents lorsqu’un chiffre enregistré paraît incohérent. Évitez de partager des prompts bruts, des identifiants ou du contenu de projet sans rapport dans un rapport public.
