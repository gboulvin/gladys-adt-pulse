# ADT Pulse

Armez, désarmez et surveillez votre alarme ADT et ses capteurs depuis Gladys, via le portail cloud ADT Pulse (États-Unis et Canada).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **ADT Pulse** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'identifiant et le mot de passe de votre compte ADT Pulse, choisissez le portail (États-Unis ou Canada) et l'intervalle de rafraîchissement (60 s par défaut, 30 s minimum). Enregistrez, puis utilisez **Tester la connexion** : l'intégration indique combien de capteurs elle a trouvés. ADT Pulse n'a pas d'API officielle : l'intégration lit le portail web, ce qui peut cesser de fonctionner si ADT le modifie.

## Utilisation

Ouvrez l'onglet **Découverte** et ajoutez les appareils : l'**alarme ADT** (mode 1 = désarmée, 2 = armée présence, 3 = armée absence, modifiable) et un appareil en lecture seule par capteur (porte, fenêtre, mouvement, fumée).

## Scènes et tableaux de bord

- Déclencheurs : **Mode de l'alarme modifié**, **Alarme déclenchée**, **État d'un capteur modifié** (filtre par capteur et état). Ils ne partent qu'en cas de changement, pas à la première lecture après un démarrage.
- Actions : **Régler le mode de l'alarme** (désarmée, présence, absence ; renvoie le mode obtenu et un indicateur de succès) et **Rafraîchir l'état de l'alarme**. Changer le mode depuis une scène ne déclenche aucun déclencheur, pour éviter les boucles.
- Widget **Alarme** : mode actuel, capteurs ouverts ou actifs, et boutons Armer (absence), Armer (présence) et Désarmer. ADT refuse d'armer si un capteur est ouvert.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-adt-pulse/issues).
