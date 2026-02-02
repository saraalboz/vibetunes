# 🎵 Spécification – Application Web de Lecteur de Musique

## 1. Présentation générale

L’application est un lecteur de musique web permettant aux utilisateurs d’écouter, organiser et gérer des morceaux audio directement depuis leur navigateur.  
Elle propose une interface moderne, réactive et orientée expérience utilisateur.

Objectifs principaux :
- Lecture fluide de fichiers audio
- Gestion de playlists
- Recherche et navigation rapides
- Compatibilité desktop et mobile

---

## 2. Fonctionnalités

### 2.1 Lecture audio
- Lecture / pause
- Arrêt
- Piste suivante / précédente
- Avance et retour rapide
- Réglage du volume
- Mode muet
- Lecture en boucle
- Lecture aléatoire (shuffle)

### 2.2 Gestion des morceaux
- Import de fichiers audio locaux (MP3, WAV, OGG)
- Affichage des métadonnées (titre, artiste, album, durée)
- Miniature de l’album (si disponible)

### 2.3 Playlists
- Création de playlists
- Ajout / suppression de morceaux
- Réorganisation par glisser-déposer
- Suppression de playlists

### 2.4 Recherche et navigation
- Recherche par titre, artiste ou album
- Filtrage en temps réel
- Navigation par playlist ou bibliothèque complète

### 2.5 Expérience utilisateur
- Interface responsive
- Mode sombre / clair
- Sauvegarde des préférences utilisateur
- Raccourcis clavier (voir section 5)

---

## 3. Gestion des erreurs

### 3.1 Erreurs de chargement audio
- **Fichier non trouvé ou inaccessible** : message explicite à l'utilisateur, proposition de retirer le morceau de la liste ou de la playlist
- **Format non supporté** : affichage du format attendu (MP3, WAV, OGG), suggestion de reconversion
- **Lecture impossible (codec, corruption)** : notification d'erreur, passage automatique au morceau suivant si activé, ou arrêt avec message

### 3.2 Erreurs d'import
- **Fichier trop volumineux** : limite configurable, message avec taille max acceptée
- **Type de fichier invalide** : liste des extensions acceptées affichée dans le message
- **Échec de lecture des métadonnées** : utilisation de valeurs par défaut (titre = nom du fichier, artiste/album inconnus) sans bloquer l'import

### 3.3 Erreurs de stockage
- **localStorage / IndexedDB plein** : alerte utilisateur, proposition de vider le cache ou des playlists, désactivation de la sauvegarde auto si nécessaire
- **Données corrompues au chargement** : tentative de récupération partielle, sinon réinitialisation propre avec message d'avertissement

### 3.4 Comportement global
- Toutes les erreurs bloquantes affichent un message clair (toast, bandeau ou modal selon la gravité)
- Les erreurs non bloquantes peuvent utiliser des notifications discrètes
- Aucune erreur ne doit faire planter l'application : try/catch et gestion des rejets de promesses
- Journalisation optionnelle des erreurs en console en mode développement

---

## 4. États de chargement

### 4.1 Chargement initial
- **Au démarrage de l'app** : indicateur (spinner ou skeleton) jusqu'à ce que les playlists et préférences soient chargées depuis le stockage
- **Bibliothèque vide** : message d'accueil invitant à importer des fichiers, pas de spinner inutile

### 4.2 Import et chargement de morceaux
- **Pendant l'import de fichiers** : barre de progression ou indicateur « Import en cours… » avec nombre de fichiers traités
- **Chargement d'un morceau pour lecture** : état « Chargement… » sur la barre de lecture (ou désactivation courte des contrôles) jusqu'à ce que le buffer soit prêt
- **Changement de piste** : transition fluide (placeholder ou ancien titre avec indicateur) pour éviter les écrans vides

### 4.3 Actions asynchrones
- **Sauvegarde / mise à jour de playlist** : feedback bref (icône de validation ou texte « Enregistré ») sans bloquer l'UI
- **Recherche** : pas de spinner si le filtrage est instantané ; pour de très grandes listes, indicateur optionnel pendant le filtrage

### 4.4 Règles d'affichage
- Toujours indiquer visuellement qu'une action est en cours lorsque l'utilisateur doit attendre (> ~200 ms)
- Désactiver les contrôles concernés pendant le chargement quand une double action pourrait poser problème (ex. « Suivant » pendant le chargement d'une piste)

---

## 5. Raccourcis clavier

### 5.1 Lecture
| Raccourci | Action |
|-----------|--------|
| **Espace** | Lecture / Pause |
| **Ctrl + Alt + P** (ou **Media Play/Pause** si supporté) | Lecture / Pause |
| **Ctrl + Alt + S** | Arrêt (stop) |

### 5.2 Navigation dans la liste
| Raccourci | Action |
|-----------|--------|
| **Flèche Haut / K** | Piste précédente |
| **Flèche Bas / J** | Piste suivante |
| **Ctrl + Flèche Haut** | Début de la liste |
| **Ctrl + Flèche Bas** | Fin de la liste |

### 5.3 Progression
| Raccourci | Action |
|-----------|--------|
| **Flèche Gauche** | Retour rapide (ex. −5 s) |
| **Flèche Droite** | Avance rapide (ex. +5 s) |
| **Ctrl + Flèche Gauche** | Début du morceau |
| **Ctrl + Flèche Droite** | Fin du morceau |

### 5.4 Volume et options
| Raccourci | Action |
|-----------|--------|
| **M** | Muet / Démuet |
| **Flèche Haut** (focus volume) | Augmenter le volume |
| **Flèche Bas** (focus volume) | Diminuer le volume |
| **L** | Activer / Désactiver la boucle |
| **S** | Activer / Désactiver le mode aléatoire (shuffle) |

### 5.5 Interface
| Raccourci | Action |
|-----------|--------|
| **Ctrl + F** ou **/** | Focus sur la barre de recherche |
| **Échap** | Fermer modale / annuler recherche / quitter le focus |

### 5.6 Règles
- Les raccourcis ne s'activent que lorsque l'utilisateur n'est pas en train de taper dans un champ de texte (recherche, renommage).
- Liste des raccourcis affichée dans les Paramètres (section « Raccourcis clavier »).
- Possibilité d'afficher une aide rapide (ex. **?** ) avec la liste des raccourcis.

---

## 6. Composants d’Interface Utilisateur

### 6.1 Barre de lecture (Player Bar)
- Bouton lecture / pause
- Boutons précédent / suivant
- Barre de progression
- Contrôle du volume
- Affichage du morceau en cours

### 6.2 Bibliothèque musicale
- Liste des morceaux
- Affichage en tableau ou en liste
- Informations principales (titre, artiste, durée)

### 6.3 Gestionnaire de playlists
- Liste des playlists
- Bouton de création
- Menu contextuel (renommer, supprimer)

### 6.4 Barre de recherche
- Champ de saisie
- Icône de recherche
- Résultats filtrés dynamiquement

### 6.5 Paramètres
- Sélecteur de thème
- Gestion des raccourcis clavier
- Options de lecture par défaut

---

## 7. APIs Externes Utilisées

### 7.1 Web Audio API
Utilisée pour :
- Le contrôle avancé de la lecture audio
- La gestion du volume
- Les effets sonores éventuels

### 7.2 HTML5 Audio API
Utilisée pour :
- Charger et lire les fichiers audio
- Gérer les événements de lecture (play, pause, ended, timeupdate)

### 7.3 API de stockage (Web Storage)
- `localStorage` :
  - Sauvegarde des playlists
  - Préférences utilisateur (thème, volume)
- `IndexedDB` (optionnel) :
  - Stockage local de bibliothèques musicales volumineuses

---

## 8. Description des Principales Fonctions JavaScript

### 8.1 `loadTrack(trackId)`
Charge un morceau audio à partir de son identifiant.

**Responsabilités :**
- Récupérer les métadonnées du morceau
- Initialiser l’objet Audio
- Mettre à jour l’interface utilisateur
- Préparer la lecture

---

### 8.2 `playTrack()`
Démarre ou reprend la lecture du morceau en cours.

**Responsabilités :**
- Lancer la lecture audio
- Mettre à jour l’état du player
- Synchroniser l’UI (icône play/pause, animation)

---

### 8.3 `pauseTrack()`
Met en pause la lecture en cours.

**Responsabilités :**
- Suspendre la lecture audio
- Conserver la position actuelle
- Mettre à jour l’interface utilisateur

---

### 8.4 `updateProgressBar(currentTime, duration)`
Met à jour la barre de progression du morceau.

**Responsabilités :**
- Calculer le pourcentage de lecture
- Mettre à jour l’affichage du temps écoulé
- Gérer les interactions utilisateur (seek)

---

### 8.5 `setVolume(value)`
Ajuste le volume du lecteur.

**Responsabilités :**
- Modifier le volume audio
- Sauvegarder la préférence utilisateur
- Mettre à jour l’icône du volume

---

### 8.6 `createPlaylist(name)`
Crée une nouvelle playlist.

**Responsabilités :**
- Générer un identifiant unique
- Initialiser une playlist vide
- Sauvegarder la playlist en stockage local
- Rafraîchir l’UI

---

### 8.7 `addTrackToPlaylist(trackId, playlistId)`
Ajoute un morceau à une playlist existante.

**Responsabilités :**
- Mettre à jour la structure de données
- Éviter les doublons
- Sauvegarder les modifications
- Mettre à jour l’affichage

---

### 8.8 `searchTracks(query)`
Filtre les morceaux selon la recherche utilisateur.

**Responsabilités :**
- Comparer la requête aux métadonnées
- Retourner les résultats pertinents
- Mettre à jour la liste affichée en temps réel

---

## 9. Évolutions Futures (Optionnel)

- Synchronisation cloud
- Authentification utilisateur
- Partage de playlists
- Visualiseur audio
- Support du streaming en ligne

---

## 10. Contraintes Techniques

- Compatible avec les navigateurs modernes
- Pas de dépendance serveur obligatoire
- Performance fluide avec de grandes bibliothèques
- Accessibilité (clavier, lecteurs d’écran)

---

📌 **Fin du document**
