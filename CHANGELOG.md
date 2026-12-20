# Changelog

## 1.1.0

- `media-now-card` (En cours) : affiche aussi les écrans allumés (TV, Shield…) avec le nom de l'appli ouverte (ex. « Orange TV »), au lieu de « Rien en lecture ». Nouvelle option `show_on` (activée par défaut).
- `media-now-card` : un même écran vu par plusieurs intégrations (Android TV, Philips…) n'apparaît qu'une fois.
- `creators-card` (Créateurs) : une seule ligne par chaîne YouTube. L'intégration crée trois capteurs par chaîne (« Dernière mise en ligne », « Latest video », « Latest short ») ; la carte garde la publication la plus récente, et une même vidéo n'apparaît qu'une fois.

## 1.0.0

Première version : 8 cartes multimédia avec éditeur graphique.

- `media-now-card` (En cours) : ce qui joue partout, sans doublons ni membres de groupe, avec la minuterie et une alerte si Music Assistant est arrêté.
- `media-transfer-card` (Envoyer la musique) : déplacer la file Music Assistant ou ajouter un lecteur au groupe, cibles rangées par étage.
- `media-zone-card` (Pièce) : les appareils d'une pièce, indisponibles en zone hachurée, minuterie sommeil optionnelle (durées, +15 min, arrêt, suspension).
- `media-volume-card` (Mixeur) : tous les volumes, raccourcis (Parler, Sourdine…) et bouton Rétablir.
- `av-receiver-card` (Ampli) : volume en dB, sources, mode son, décodeur, scènes, options, courbe du volume sur 24 h, historique des réglages.
- `stream-launcher-card` (Diffuser) : coller un lien YouTube, Twitch, une URL ou un ID et l'envoyer sur un écran, avec les récents.
- `creators-card` (Créateurs) : favoris YouTube et Twitch en direct ou avec une nouvelle vidéo, trouvés automatiquement (capteurs YouTube avec video_id/published_at, chaînes Twitch suivies).
- `ma-status-card` (Statut Music Assistant) : état, version, processeur, mémoire, lecteurs prêts et indisponibles.
