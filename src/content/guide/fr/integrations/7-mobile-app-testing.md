<!-- guide-revision: mission-first-v1 -->

# Tapflow

Tapflow diffuse le Simulateur iOS et les émulateurs Android dans Specrails. Avec lui activé, un agent qui construit une Spec peut lancer l'app qu'il construit et ses propres tests sur un appareil. **Installer** lance l'installation de Tapflow, qui peut demander votre mot de passe et installer le SDK Android. Ensuite, **Activer Tapflow** pendant que vous testez et **Désactiver Tapflow** après ; les appareils démarrent quand il le faut. Il nécessite macOS sur Apple Silicon.

## Le catalogue

| Plugin | Portée | Ce qu'il fait |
| --- | --- | --- |
| **Headroom AI** | Tout Specrails | Fait passer les requêtes de Claude et de Codex par un proxy local qui économise des tokens |
| **Tapflow** | Tout Specrails | Fait tourner des simulateurs iPhone et des émulateurs Android, pour que les agents testent les apps mobiles qu'ils construisent |
| **Jira** | Un projet | Garde les Specs d'un projet synchronisées avec un [tableau Jira](3-jira-integration.md) |
| **Serena** | Un projet | Aide l'agent à se repérer dans le code par symboles et références, pas seulement par texte |

Un plugin **Global** s'applique partout. Un plugin **Projet** n'affecte que les projets où vous le configurez.

Chaque carte a un seul bouton : **Installer**, **Gérer** une fois qu'il est là, ou **Examiner** quand quelque chose demande votre attention.

[Ajouter des plugins](2-plugins.md)
