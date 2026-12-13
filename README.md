# Biwaire Maison Card

La maison en photo dans Home Assistant : **la photo change avec la météo et l'heure**, les **flux d'énergie sont animés** sur la maison avec leur puissance, les **tuiles du haut** ouvrent leur panneau d'infos comme sur la carte Eco, et **jusqu'à 8 batteries** sont affichées en bas.

Création : **Biwaire**

![Aperçu de jour](images/apercu-jour.png)
![Aperçu de nuit](images/apercu-nuit.png)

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

14 ambiances, choisies avec votre entité `weather` et le soleil (`sun.sun`) :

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
- **Photo affichée** : laissez « Automatique », ou choisissez une photo pour l'essayer.
- **Vos propres photos** : chaque ambiance peut être remplacée par votre photo (ex. `/local/maison/jour.jpg`). Gardez le même cadrage pour que les flux tombent au bon endroit.

## Les flux d'énergie

Des « tubes » lumineux à angles droits relient les panneaux, le réseau, les batteries, la borne de recharge, le chauffe-eau et le chauffage à la maison. Les chevrons ›› défilent dans le sens de l'énergie, plus vite quand la puissance monte, et la valeur est écrite sur chaque tube.
- Réseau : rouge à l'achat, vert à la vente
- Batteries : vert en charge, orange en décharge
- Voiture : la borne du garage est reliée à la voiture par un câble, qui s'allume pendant la charge

Un flux sous 10 W disparaît.

## Les tuiles

Solaire, Maison, Batteries, Extérieur, Réseau, Voiture (si renseignée), **ECS** et **Chauffage / PAC** (en option, une ou plusieurs zones). Toucher une tuile (ou une pastille sur la photo) ouvre son panneau : détails, prévisions Solcast, HP / HC, consigne, mode et préréglage du chauffage…

![Panneau chauffage](images/apercu-chauffage.png)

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
