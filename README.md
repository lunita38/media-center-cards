# Media Center Cards

Série de cartes multimédia pour Home Assistant, pensée pour le mobile, lisible en clair et en sombre (charte « Google Nest » : sans ombre, coins 10 px).

## Dernière version : 1.1.0

En cours affiche aussi les écrans allumés (TV, Shield…) avec leur appli, une seule fois par écran. Créateurs n'affiche plus qu'une ligne par chaîne YouTube. Détail complet dans [CHANGELOG.md](CHANGELOG.md).

## Installation

Marketplace (HACS) → menu ⋮ → Dépôts personnalisés → `https://github.com/lunita38/media-center-cards`, catégorie **Dashboard** → installer **Media Center Cards**. La ressource `media-center-cards.js` est ajoutée en module.

## Les cartes

Chaque image montre la carte en mode clair (à gauche) et sombre (à droite), à la largeur d'un téléphone.

### En cours · `custom:media-now-card`
Ce qui joue partout, plus les écrans allumés avec leur appli (TV, Shield…), sans doublons ni membres de groupe, avec la minuterie en cours et une alerte si Music Assistant est arrêté.

![En cours](images/media-now-card.png)

### Statut Music Assistant · `custom:ma-status-card`
État, version, lecteurs prêts, processeur, mémoire, lignes libres (pont Sendspin…), lecteurs indisponibles.

![Statut Music Assistant](images/ma-status-card.png)

### Envoyer la musique · `custom:media-transfer-card`
Choisir la source, puis déplacer la file Music Assistant ou ajouter un lecteur au groupe.

![Envoyer la musique](images/media-transfer-card.png)

### Pièce · `custom:media-zone-card`
Les appareils d'une pièce (indisponibles en zone hachurée) et une minuterie sommeil optionnelle.

![Pièce](images/media-zone-card.png)

### Mixeur · `custom:media-volume-card`
Tous les volumes, des raccourcis (Parler, Sourdine…) et « Rétablir » pour revenir aux volumes d'avant.

![Mixeur](images/media-volume-card.png)

### Ampli · `custom:av-receiver-card`
Volume en dB, sources, mode son, décodeur, scènes, options, courbe du volume sur 24 h (trou hachuré quand l'ampli est indisponible) et historique repliable.

![Ampli](images/av-receiver-card.png)

### Diffuser · `custom:stream-launcher-card`
Coller un lien YouTube, Twitch, une URL ou un identifiant, choisir l'écran, envoyer. Les récents restent sur l'appareil.

![Diffuser](images/stream-launcher-card.png)

### Créateurs · `custom:creators-card`
Favoris YouTube et Twitch en direct ou avec une nouvelle vidéo, bouton ▶ pour lancer sur la TV. Avec `auto_youtube: true` et `auto_twitch: true`, la carte trouve seule les capteurs YouTube (video_id + published_at) et les chaînes Twitch suivies.

![Créateurs](images/creators-card.png)

### Exemples

```yaml
type: custom:media-zone-card
title: Mezzanine
icon: 🛏️
entities:
  - media_player.tv_mezzanine
  - entity: media_player.chambre
    name: Chambre
sleep:
  timer: timer.minuterie
  durations: [60, 90, 120, 150]
  end_text: éteint la chambre
```

```yaml
type: custom:media-volume-card
presets:
  - name: Parler
    icon: 🗣️
    volume: 30
    entities: [media_player.cuisine, media_player.salon]
restore: true
groups:
  - name: 1er étage
    entities: [media_player.cuisine, media_player.salon]
```

```yaml
type: custom:media-transfer-card
groups:
  - name: 1er étage
    entities: [media_player.cuisine, media_player.salon]
```

Services utilisés : `music_assistant.transfer_queue`, `media_player.*`, `timer.*`, `media_extractor.play_media`, `select.select_option`, `button.press`.
