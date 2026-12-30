# Biwaire Maison Card

La maison en photo dans Home Assistant : **la photo change avec la météo et l'heure**, les **flux d'énergie sont animés** sur la maison avec leur puissance, les **tuiles du haut** ouvrent leur panneau d'infos comme sur la carte Eco, et **jusqu'à 8 batteries** sont affichées en bas.

Création : **Biwaire**

![Aperçu de jour](images/apercu-jour.png)
![Aperçu de nuit](images/apercu-nuit.png)

## Nouveautés 1.6.0

![Nouvelle barre de tuiles](images/apercu-nouveautes-1.6.jpg)

Les tuiles du haut fonctionnent comme sur la Système Solaire :

- **Une ligne**, avec des flèches pour faire défiler.
- **Appui long puis glisser** : pose une tuile où tu veux, les autres ne bougent pas et la place quittée reste vide. ↺ remet tout en place.
- **Lumières et prises**, avec un bouton menu.
- **Cartes liées** : ouvrir une autre carte depuis une tuile.
- **Tuiles à cacher** et transparence réglable.

👥 Groupe Facebook : [Cartes Home Assistant et entraide Biwaire & Tazzdel](https://www.facebook.com/share/g/1CZotd3ZxV/)

## Installation

### Avec le Marketplace (Home Assistant 2026.11 et plus)
1. Paramètres → **Marketplace** → **Ajouter depuis un lien**
2. Adresse : `https://github.com/Biwaire/Biwaire-maison-card` · Type : **Tableau de bord**
3. Installez **Biwaire Maison Card**, puis videz le cache (Ctrl + F5 ou rechargez l'application).

> Home Assistant 2026.10 ou plus ancien : HACS → ⋮ → Dépôts personnalisés, même adresse.

### À la main
1. Copiez `dist/biwaire-maison-card.js` dans `/config/www/`
2. Paramètres → Tableaux de bord → ⋮ → **Ressources** → ajoutez `/local/biwaire-maison-card.js` (type : module JavaScript).

Ajoutez ensuite la carte **Biwaire Maison Card** : tout se règle dans l'éditeur visuel.

## La photo suit la météo

![Les photos selon la météo](images/apercu-meteo.jpg)

15 ambiances (dont **Noël**), choisies avec votre entité `weather` et le soleil (`sun.sun`) :

| Météo | Jour | Lever / coucher | Nuit |
|---|---|---|---|
| Ensoleillé | Jour ensoleillé | Coucher de soleil | Nuit claire ou pleine lune |
| Éclaircies | Jour ensoleillé | Coucher de soleil | Nuit, pleine lune |
| Nuageux | Jour nuageux | Jour nuageux | Nuit nuageuse |
| Pluie, averses, grêle | Pluie (animée) | Pluie | Nuit de pluie (animée) |
| Orage | Orage (pluie + éclairs) | Orage | Nuit d'orage |
| Neige | Neige (animée) | Neige | Nuit sous la neige |
| Brouillard | Brouillard | Brouillard | Nuit de brouillard |

- La lune est calculée toute seule (ou lue dans `sensor.moon_phase` si vous l'avez).
- **Mode Noël** 🎄 : dans l'éditeur, rubrique « Météo et photo de la maison », choisissez un interrupteur (`input_boolean` ou `switch`, ex. `input_boolean.mode_noel`) dans **Mode Noël**. Quand il est sur « on », la photo de Noël s'affiche et **la météo est désactivée** (plus de changement de photo, ni pluie, ni neige, ni éclairs animés) et **les flux d'énergie sont masqués**, ainsi que **la voiture**. Sur « off », la carte repart en automatique. En YAML : `noel: input_boolean.mode_noel`. Vous pouvez aussi choisir la photo « Noël » à la main dans **Photo affichée**.
- **Sapin illuminé** ✨ : sur la photo de Noël, les guirlandes et l'étoile du sapin scintillent. Décochez **Lumières de Noël (sapin, guirlande, couronne)** dans l'éditeur (ou `tree_lights: false` en YAML) pour les éteindre. Cochez **Lumières multicolores** (ou `tree_multicolor: true` en YAML) pour des guirlandes rouges, vertes, bleues, jaunes et roses au lieu du blanc chaud. La **guirlande** et la **couronne** au-dessus de la cheminée scintillent aussi, et la **flamme de la cheminée vacille** : décochez **Flamme de la cheminée animée** (ou `fire_anim: false` en YAML) pour la figer. De la **neige tombe aussi derrière la fenêtre** du salon : décochez **Neige qui tombe à la fenêtre** (ou `window_snow: false` en YAML) pour l'arrêter. Le scintillement est calé sur la photo de la carte : il n'apparaît pas si vous la remplacez par la vôtre.
- **Photo affichée** : laissez « Automatique », ou choisissez une photo pour l'essayer.
- **Vos propres photos** : chaque ambiance peut être remplacée par votre photo (ex. `/local/maison/jour.jpg`). Gardez le même cadrage pour que les flux tombent au bon endroit.

## Les flux d'énergie

Des « tubes » lumineux à angles droits relient les panneaux, le réseau, les batteries, la borne de recharge, le chauffe-eau et le chauffage à la maison. Les chevrons ›› défilent dans le sens de l'énergie, plus vite quand la puissance monte, et la valeur est écrite sur chaque tube.
- Réseau : rouge à l'achat, vert à la vente
- Batteries : vert en charge, orange en décharge
- Voiture : la borne du garage est reliée à la voiture par un câble, qui s'allume pendant la charge

Un flux sous 10 W disparaît. Pour les masquer tous (avec leurs puissances et les pastilles sur la photo) : éditeur, rubrique « Météo et photo de la maison », décochez **Flux d'énergie animés** (ou `flows: false` en YAML). Ils sont aussi masqués automatiquement avec la photo de Noël.

## Les tuiles

**Changer l'ordre** : appui long sur une tuile du haut, puis glisse-la à gauche ou à droite. Les tuiles restent alignées et l'ordre est retenu sur l'appareil. Pour imposer un ordre partout : `tile_order: [sol, bat, grd, hou, ext, ev, ev2, ecs, pac, pool, cam]` · pour bloquer : `move_tiles: false`.

Solaire, Maison, Batteries, Extérieur, Réseau, Voiture ou **Borne** (si renseignée), **seconde voiture** (en option), **ECS**, **Chauffage / PAC** et **Piscine** (en option, une ou plusieurs zones). Toucher une tuile (ou une pastille sur la photo) ouvre son panneau : détails, prévisions Solcast, HP / HC, consigne, mode et préréglage du chauffage…

![Panneau chauffage](images/apercu-chauffage.png)

## Batteries, chauffe-eau, borne et piscine

La fenêtre des **batteries** accueille tes réglages (mode de gestion, puissances max, seuils, planning de recharge, LED, off-grid), celle du **chauffe-eau** tes scripts et interrupteurs, la tuile **Voiture** devient **Borne** avec toutes ses commandes, et une tuile **Piscine** apparaît.

Quatre panneaux de commande, **tout se règle dans l'éditeur visuel** (rubrique « 🏠 Panneau Maison » ou « Batteries, chauffe-eau, borne et piscine ») : ajoute une commande, choisis l'entité, son nom, et dans « Options » l'unité, le pas, la tension (pour afficher des ampères), les boutons rapides, la confirmation… Les flèches ↑ ↓ changent l'ordre. Le YAML reste possible :

- **Batteries** (`battery_panel`) : mode de gestion, puissances max avec boutons rapides, seuils, planning de recharge, LED et off-grid.
- **Chauffe-eau** : tes scripts (forçage, arrêt, programme), avec l'état du forçage en cours, et tes interrupteurs.
- **Borne** : état de la borne, intensité réglable en ampères, marche / arrêt, mode, sources d'énergie, modes autorisés, planning et tes voitures.
- **Piscine** : pompe automatique avec sa plage horaire, marche forcée avec durée et temps restant.

Chaque commande s'affiche selon son type d'entité :

| Entité | Affichage |
|---|---|
| `script`, `scene`, `button` | bouton ▶ « Lancer » (`confirm:` demande une confirmation, `state_entity:` affiche une valeur, ex. la durée du forçage) |
| `input_boolean`, `switch`, `light`, `automation` | interrupteur (`readonly: true` = simple voyant) |
| `input_number`, `number` | − valeur + (`voltage: 230` affiche des ampères, `min` / `max` / `step` / `unit`, `presets: [0, 2400]` ajoute des boutons rapides) |
| `input_select`, `select` | un bouton par choix (`labels:` pour renommer) |
| `input_datetime` | heure modifiable |
| `timer` | temps restant |
| autre (`sensor`…) | valeur, et sa fiche au toucher |

```yaml
battery_panel:
  sections:
    - title: Mode de gestion
      controls:
        - entity: input_select.xxx_mode_batteries
    - title: Puissances maximales
      controls:
        - entity: number.xxx_max_charge_power
          name: Puissance de charge max
          step: 50
          presets: [50, 2400, 4800]
    - title: Planning de recharge
      toggle: input_boolean.xxx_planning_recharge
      controls:
        - entity: input_number.xxx_recharge_puissance
          name: Puissance planifiée
      slots:
        - name: Nuit
          start: input_datetime.xxx_debut_nuit
          end: input_datetime.xxx_fin_nuit
water_heater:
  controls:
    - entity: script.xxx_forcage_palier
      name: Forçage par palier
      state_entity: input_number.xxx_force_duree   # 0 = OFF, sinon « 30 min »
      unit: min
    - entity: script.xxx_forcage_off
      name: Arrêter le forçage
    - entity: script.xxx_programme
      name: Programme 14h34 → 17h04
      confirm: Lancer le programme ?
    - entity: input_boolean.xxx_forcage_nuit
      name: Forçage nuit
charger:
  name: Borne
  status_entity: sensor.xxx_etat_de_charge         # Débranchée, Branchée, En charge…
  power_entity: sensor.xxx_puissance               # au-dessus de 100 W : « En charge »
  info:
    - entity: sensor.xxx_energie
      name: Énergie
  sections:
    - controls:
        - entity: number.xxx_puissance_maximale_de_charge
          name: Intensité
          voltage: 230
          min: 6
          max: 32
        - entity: switch.xxx_demarrer_la_recharge
          name: Recharge
        - entity: select.xxx_mode_de_controle
          name: Mode
    - title: Modes autorisés
      controls:
        - entity: input_boolean.xxx_charge_boost
          name: Boost
    - title: Planning
      toggle: input_boolean.xxx_planning_recharge
      slots:
        - name: Nuit
          start: input_datetime.xxx_debut_nuit
          end: input_datetime.xxx_fin_nuit
  cars:
    - name: Ma voiture
      soc: sensor.xxx_batterie
      range: sensor.xxx_autonomie
      charging: binary_sensor.xxx_en_charge
      plug: sensor.xxx_etat_du_branchement
      time_left: sensor.xxx_temps_de_charge_restant
pool:
  name: Piscine
  state_entity: switch.xxx_pompe                   # facultatif
  sections:
    - title: Pompe automatique
      controls:
        - entity: input_boolean.xxx_piscine_auto
          name: Mode automatique
      slots:
        - name: Plage
          start: input_datetime.xxx_piscine_debut
          end: input_datetime.xxx_piscine_fin
    - title: Marche forcée
      controls:
        - entity: input_boolean.xxx_piscine_forcee
          name: Marche forcée
        - entity: input_number.xxx_piscine_duree
          name: Durée
        - entity: timer.xxx_piscine
          name: Temps restant
```

## Seconde voiture

Dans l'éditeur, rubrique **Seconde voiture** : choisis la batterie, l'autonomie, la puissance de recharge ou l'état « En charge ». Une seconde tuile apparaît à côté de la première ; un appui ouvre son panneau.

```yaml
car2:
  name: Voiture 2
  soc: sensor.xxx_batterie
  range: sensor.xxx_autonomie
  power: sensor.xxx_puissance_recharge
  charging: binary_sensor.xxx_en_charge
  plug: sensor.xxx_etat_du_branchement
  time_left: sensor.xxx_temps_de_charge_restant
  lock: lock.xxx_voiture
```

## Caméras

Dans l'éditeur, rubrique **Caméras** : choisis tes caméras. Une tuile **Caméras** apparaît en haut ; elle ouvre les images de toutes tes caméras, rafraîchies toutes les 10 s. Un appui sur une image ouvre le direct.

```yaml
cameras:
  - entity: camera.xxx_piscine
    name: Piscine
  - camera.xxx_allee
```

## Puissance souscrite et dépassements

Dans l'éditeur, rubrique **Tuile Réseau** : règle ta **puissance souscrite** de 3 à 22 kW et le seuil d'alerte (90 % par défaut).

- Au-dessus du seuil d'alerte, la tuile **Réseau** passe en **orange**.
- Au-delà de la puissance souscrite, elle **clignote en rouge** : « ⚠ Dépassement · 9,4 / 9 kW ».
- **Alerte sonore** : un triple bip au début du dépassement, puis toutes les 30 s tant qu'il dure. « 🔇 Couper le son » dans la fenêtre Réseau le coupe jusqu'à la fin du dépassement, « 🔔 Tester le son » le fait entendre. Désactivable dans l'éditeur (`sound: false`). Le son sort de l'appareil où la carte est ouverte, après au moins un toucher sur la page (règle des navigateurs).
- La fenêtre Réseau montre la jauge, le nombre de dépassements du jour, le dernier, et le pic le plus haut. Cet historique est **retenu sur l'appareil** (même après fermeture) et s'efface d'un bouton.

```yaml
grid_info:
  limit: 9      # kW
  alert: 90     # %
  sound: true   # alerte sonore
```

## Les batteries

Jusqu'à **8 batteries** en bas : niveau, charge ▼ / décharge ▲ en couleur, température. Zendure et Izypower / Isypower sont détectées automatiquement, sinon renseignez-les dans « Batterie 1 » à « Batterie 8 » (un capteur de puissance, ou deux : charge et décharge).

## Véhicule dans le garage

Par défaut le garage est vide : seule la borne s'affiche quand des capteurs de voiture sont renseignés. Pour garer **votre** véhicule (rubrique **Véhicule dans le garage** de l'éditeur) :
- Une photo une photo **détourée** (fond transparent, `.png` ou `.webp`) dans `/config/www/`, puis `/local/ma_voiture.png` dans « Photo du véhicule ».
- Réglez la **taille**, le **décalage** horizontal / vertical, et **retourner** si elle est dans le mauvais sens.
- Videz « Photo du véhicule » pour retrouver le garage vide.

Exemple en YAML :
```yaml
vehicle:
  image: /local/ma_voiture.png
  size: 90
  x: -10
  flip: true
```

## Licence

© 2026 Biwaire · [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr) (code et images).
Utilisation et partage libres en citant les auteurs ; **pas de revente** ni d'usage commercial ; toute version modifiée doit garder la même licence.

## Assistance

L'aide n'est assurée que pour la **version officielle non modifiée** de ce dépôt. Pour une question ou un problème, ouvrez une *issue* sur GitHub.

## Communauté et entraide

Une question, une idée, un retour de test ? Rejoignez le groupe Facebook **Cartes Home Assistant et entraide Biwaire & Tazzdel** : https://www.facebook.com/share/g/1CZotd3ZxV/
