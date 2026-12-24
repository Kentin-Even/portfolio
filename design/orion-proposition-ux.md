# Orion — explorer le réseau d’un opérateur télécom

Proposition pour relecture, avant intégration. Les citations sont les textes proposés pour le site. Pour commenter, écris sous « Ton retour » ou cite le repère A, B, C ou D.

**Le test décisif :** avant la démo, une personne doit pouvoir dire à quoi sert Orion et ce que tu as développé. Après la démo, elle doit pouvoir expliquer pourquoi les deux ordinateurs perdent leur connexion alors que la télé fonctionne encore. Elle n’a pas besoin de savoir définir un AS.

## A — Les premières secondes

### Orion

> Orion est une carte interactive qui montre comment les équipements d’un opérateur télécom sont reliés et dans quel état ils se trouvent. Pendant mon alternance, j’ai développé son application web, de la carte à l’écran jusqu’aux requêtes dans les bases de données. Elle aide les ingénieurs à voir ce qu’une panne touche.

**Rôle** : Développeur full-stack · **Période** : 2024–2026 · **Contexte** : Alternance chez un opérateur télécom.

**Technologies** : TypeScript, Node.js, Ogma, Next.js puis TanStack Start, Neo4j, ClickHouse et PostgreSQL. Indiquer la migration dans le détail technique plutôt que de laisser croire que les deux frameworks étaient utilisés simultanément.

Pour la carte sur l’accueil :

> Une carte interactive pour explorer le réseau d’un opérateur et repérer les équipements touchés par une panne.

### Suivez le trajet d’une connexion

> Pour découvrir le principe d’Orion, prenons un exemple à la maison. Sélectionnez le PC et suivez son trajet jusqu’à la box. Par quel appareil passe-t-il ?

**Action proposée : « Sélectionner le PC »**. Le raccourci permet de commencer même sur téléphone, où les noms sous les icônes sont actuellement masqués. L’exploration libre reste disponible.

Une fois le PC sélectionné, proposer une seconde étape sous son trajet :

> Le PC passe par le boîtier Asus. Si ce boîtier s’arrête, la télé perdra-t-elle aussi sa connexion ? Essayez sans risque : rien ne change chez vous.

**« Sélectionner le boîtier Asus »** ouvre sa fiche sans provoquer la panne. Ne pas dévoiler la réponse avant l’essai. Ce parcours guidé est facultatif : ne pas imposer un tutoriel à chaque sélection.

Appeler l’équipement « Boîtier Asus » partout, y compris dans la recherche et le trajet. Garder « AP Asus » comme terme de recherche et « Point d’accès » dans la fiche technique. Éviter « couper le Wi-Fi » : dans cet exemple, les deux PC sont reliés au boîtier par câble.

**Ton retour A —** Est-ce que cet exemple représente bien ce que tu veux montrer d’Orion ?

> …

## B — Sous la carte : rapprocher l’action de son résultat

Aujourd’hui, entre la carte et le bouton de panne, il faut passer l’heure, les vitesses, les raccourcis, la légende et plusieurs lignes d’état. La première modification à faire est de remonter la sélection et son résultat. La personne vient de choisir un appareil : elle cherche à savoir ce qu’elle peut en faire.

### Ordre de lecture proposé

1. **Carte et sélection.** Juste sous la carte, une seule zone change selon l’action. Sans sélection : « Choisissez un appareil sur la carte pour suivre son trajet. » Si le raccourci de départ est placé ici, ne pas le répéter au-dessus.
2. **Comment lire la carte ?** Trois repères courts, puis les explications facultatives du bloc C. La légende reste à la même place quand on change d’appareil.
3. **La circulation au fil de la journée.** Heure, lecture et curseur. Placer le bilan des lignes juste à côté de l’heure à laquelle il correspond. Regrouper les vitesses et les sauts horaires sous « Régler la lecture ».
4. **L’histoire du projet.** Revenir au travail réalisé chez l’opérateur, avec les textes du bloc D.

### Ce qu’on lit après avoir sélectionné le boîtier

> **Boîtier Asus · En ligne**  
> Les deux ordinateurs passent par ce boîtier pour rejoindre la box.  
> **Simuler une panne**

Après activation, remplacer le texte au même endroit :

> **Boîtier Asus en panne**  
> Les deux ordinateurs, PC et PC 2, n’ont plus de connexion. La télé reste connectée, car elle passe directement par la box.  
> **Rétablir le boîtier**

Après rétablissement :

> **Connexion rétablie**  
> Les deux ordinateurs peuvent de nouveau se connecter.

Ces phrases illustrent le cas où seul le boîtier est en panne. En cas de pannes multiples, recalculer le bilan, ne pas promettre que la télé fonctionne ou que tout est rétabli. Garder « Rétablir le réseau » pour annuler toutes les pannes. Distinguer l’appareil **en panne** de ceux qui fonctionnent mais **n’ont plus de connexion**.

### Ce qu’on lit après avoir choisi un PC

> **PC · En ligne**  
> PC → Boîtier Asus → Box → Réseau de l’opérateur → Google  
> **Voir toutes les étapes**

Le trajet court nomme les étapes utiles. Le détail conserve la liste complète, dans l’ordre, avec les noms techniques et les numéros de réseau. En cas de coupure, remplacer le trajet par « Ce PC ne peut plus joindre le service de Google. » Ne nommer la cause que si elle est établie. Pour la destination Google elle-même, ne pas proposer de panne ni de trajet vers elle-même.

### La circulation au fil de la journée

> Déplacez le curseur pour voir comment les connexions sont utilisées à différentes heures.

Remplacer « Lire » par « Lancer la journée », garder « Mettre en pause ». Indiquer « Heure simulée » à côté de l’heure. Ne pas lancer la lecture automatiquement.

Quand tout est normal, remplacer les trois lignes « aucun » par « Aucune liaison chargée ou coupée. » Sinon, afficher les groupes non vides avec les liaisons concernées, par exemple « Connexions coupées : Box – Boîtier Asus, Boîtier Asus – PC, Boîtier Asus – PC 2 ». Garder cette liste lisible hors du dessin. Une ligne très utilisée peut encore fonctionner : ne pas la compter comme une panne.

**Ton retour B —** Le passage du trajet du PC à la panne du boîtier te paraît-il naturel ?

> …

## C — La nouvelle légende

### Toujours visible : « Comment lire la carte ? »

Chaque ligne commence par un **échantillon du dessin réel** de Sigma, pas par le nom d’un concept. Les descriptions de gauche ci-dessous sont des consignes de réalisation, pas du texte à afficher.

| Exemple à reproduire | Texte à afficher |
| --- | --- |
| Icône du PC, puis la même entourée | **Appareils** — Le contour montre par où passe la connexion choisie. |
| Trait continu et trait en tirets, chacun avec son libellé | **Connexions** — Trait plein : câble. Tirets : Wi-Fi. |
| Quatre traits de même épaisseur avec leurs libellés | **Utilisation** — Normale · Élevée · Presque pleine ou pleine · Coupée. |

Montrer le contour sur une vraie icône, pas sur un rond vide qui pourrait être confondu avec une étape du réseau. Le fond inversé indique l’appareil choisi ; le contour indique le trajet. Garder le focus clavier identifiable indépendamment de ces deux états.

Sous ces repères, une phrase courte, qui reste visible même si les détails sont fermés :

> Les points mobiles montrent dans quel sens circulent les données. Au-delà de la box, certaines liaisons, leur capacité et le trafic des autres abonnés sont estimés.

En mode mouvement réduit, remplacer « Les points mobiles » par « Les flèches ». Lorsque la lecture est en pause, préciser que les points sont figés.

### À ouvrir selon la question

Trois volets indépendants, fermés au départ. Leur titre doit permettre de trouver une réponse sans connaître le vocabulaire. Éviter les infobulles au survol et la fenêtre qui recouvre la carte.

**« Que signifient les ronds de couleur ? »**

> Après la box, les données traversent plusieurs réseaux. Les ronds indiquent les étapes du trajet. Leur couleur indique qui gère le réseau à chaque étape.
>
> Bleu : Bouygues Telecom. Vert : Google. Gris : réseau non identifié.
>
> Un réseau géré selon des règles communes peut avoir son propre numéro, appelé numéro d’AS (« système autonome »). Ici, AS5410 désigne le réseau de Bouygues Telecom et AS15169 celui de Google.

Associer chaque nom à son rond et à son numéro dans la liste. Le vert d’un rond signifie « Google », pas « tout va bien ». Les chiffres **sur** les ronds indiquent le rang de l’étape, pas le numéro d’AS. Plusieurs ronds de même rang représentent des passages possibles. La taille illustre le rôle supposé de l’équipement, pas sa vitesse ni la quantité de données. Si cette différence de taille n’aide pas les lecteurs, tester des ronds de taille uniforme.

**« Pourquoi certaines lignes changent-elles de couleur ? »**

> Comme une route, une connexion peut être peu fréquentée ou presque pleine. La couleur indique la part de sa capacité utilisée. Une ligne rouge peut encore transporter des données.

| Trait | Sens | Part utilisée |
| --- | --- | --- |
| Gris | Utilisation normale | Moins de 70 % |
| Ambre | Utilisation élevée | De 70 % à moins de 95 % |
| Rouge | Presque pleine ou pleine | À partir de 95 % |
| Gris pâle | Connexion indisponible | Aucun passage utilisable |

> Vers l’appareil, les données arrivent. Dans l’autre sens, elles partent. Plus les points sont rapprochés, plus il passe de données dans ce sens. Leur vitesse ne représente pas celle de la connexion.

Réutiliser les seuils du simulateur. Pas de pourcentage sur les traits, ni de changement d’épaisseur ou de couleur pour la sélection. Les tirets restent réservés au Wi-Fi. Sur mobile, présenter ces valeurs en liste, sans tableau à faire défiler.

**« Que sait-on du trajet après la box ? »**

> La destination choisie est le service DNS de Google. Il aide les appareils à trouver l’adresse d’un site à partir de son nom. C’est un exemple de destination, pas un passage obligé pour tout Internet.
>
> Une mesure appelée « traceroute » a permis de repérer certaines étapes depuis une connexion domestique. Elle ne montre pas tous les équipements ni toutes les liaisons. Un « ? » indique une étape ajoutée pour expliquer le trajet. Une étape non identifiée n’est pas forcément en panne.

Légende de provenance à conserver près de la carte :

> Représentation reconstituée, données fictives. Certaines étapes vers Google proviennent d’une mesure réelle. Le trafic est simulé.

### Mise en page et accessibilité

- Sur grand écran, aligner les trois repères sur la grille Braise. Sur téléphone, les empiler avec leur exemple à gauche. Laisser les libellés revenir à la ligne. Séparer les groupes par des filets, sans cartes colorées.
- Utiliser `text-body` pour le résultat, `text-small` en sans-serif pour les explications, `font-mono` seulement pour les identifiants et mesures. Reprendre les couleurs du graphe dans les deux thèmes, jamais comme seul indice.
- Prévoir une sélection par nom en complément du dessin, utilisable au clavier et au toucher. La recherche actuelle atténue les autres appareils sans sélectionner le résultat. Afficher « Aucun appareil trouvé. Essayez “PC” ou “Box”. » si nécessaire. Retirer le filtre « Réseau » tant qu’il regroupe tous les appareils.
- Utiliser des volets natifs avec un intitulé visible, des cibles d’au moins 40 px et un focus visible. Conserver le focus sur le bouton après une panne. Annoncer le bilan de l’action une seule fois, jamais chaque seconde de la simulation.

**Ton retour C —** Quel repère voudrais-tu pouvoir lire sans ouvrir de volet ?

> …

## D — Raconter le projet après la démo

Principe : ne raconter que ce que Kentin a fait. Les phrases courtes s’adressent à tous (RH, managers) ; le volet technique s’adresse aux développeurs et aux CTO.

### Juste après la démo

> Ici, une panne touche deux ordinateurs. Dans le réseau d’un opérateur, un seul équipement peut en affecter beaucoup d’autres. Orion aide les ingénieurs à s’y retrouver à cette échelle.
>
> J’ai créé cette démo pour montrer mon travail sans rien divulguer : elle s’appuie sur mon réseau domestique et ne contient aucune donnée de l’opérateur.

### Contexte

> Pendant mon alternance chez un opérateur télécom, j’ai développé l’application web d’Orion. Elle s’adresse à des ingénieurs réseau de plusieurs équipes : surveillance, conception et support.

### Problème

> Quand un équipement tombe en panne, il faut savoir ce qui en dépend et par où chercher. Un schéma figé répond mal à ces questions, car un réseau change sans cesse. Et plus la carte est grande, plus elle devient lente à afficher et difficile à lire.

### Solution

> **Une carte pour explorer le réseau.** J’ai développé l’interface qui affiche les équipements et leurs liaisons. On cherche un équipement, on voit à quoi il est relié et si ses liaisons sont saturées.
>
> **Les données derrière la carte.** J’ai écrit la partie serveur et les requêtes qui récupèrent les informations dans les bases de données.
>
> **Le meilleur chemin entre deux équipements.** Comme un GPS, Orion peut calculer un trajet en tenant compte du coût de chaque route. J’ai intégré ce calcul.
>
> **Une carte plus rapide.** Les très grandes cartes étaient lentes. Avec un collègue, j’ai proposé puis réalisé le passage à une nouvelle base technique.

**Volet facultatif : « Les choix techniques »**

> **Affichage.** Le graphe stocké dans Neo4j est affiché avec Ogma, une bibliothèque de visualisation de graphes.
>
> **Serveur.** En TypeScript sur Node.js, j’ai écrit les requêtes avec le pilote Neo4j et le client ClickHouse. L’application utilise aussi PostgreSQL.
>
> **Calcul de chemin.** J’ai intégré l’algorithme de Dijkstra sur une partie du graphe Neo4j. Les métriques de routage servent de poids : le chemin retenu est le moins coûteux, pas forcément celui qui traverse le moins d’équipements.
>
> **Migration.** À deux, nous avons migré l’application de Next.js vers TanStack Start pour répondre aux problèmes de performance sur les grands graphes.

### Résultats

> Orion est utilisé au quotidien par des ingénieurs. Après la migration, ils nous ont dit que l’application était nettement plus rapide.

### Note de relecture — confidentialité

Pas d’accord de l’opérateur : ne publier ni nombre d’équipements, ni temps de chargement, ni fréquentation, ni durée de détection, ni récit d’incident, même arrondis. Les durées issues du POC sont des simulations, pas des résultats constatés. Ne pas attribuer à Kentin la détection d’anomalies, la recherche de cause (RCA) ou les tableaux de bord sans préciser sa part.

**Ton retour D —** Chaque phrase en « je » décrit-elle bien ce que tu as fait toi-même ?

> …

## Vérifier auprès d’une personne qui découvre Orion

Sur téléphone, laisser la personne lire sans expliquer les sigles. Poser ces questions sans lui montrer les commandes :

1. « À quoi sert Orion ? Qu’a développé Kentin ? » Vérifier que la personne distingue le réseau de l’opérateur de la maison utilisée pour la démonstration.
2. « Peux-tu couper le boîtier Asus ? Qu’est-ce qui marche encore, et pourquoi ? » Observer si elle trouve l’action et distingue la TV des deux PC.
3. « Une ligne rouge veut-elle dire que la connexion est coupée ? » Vérifier qu’elle distingue utilisation et panne.
4. « Comment remettrais-tu tout en marche ? » Vérifier qu’elle trouve le rétablissement sans aide.

Noter ses mots et le premier endroit où elle hésite. Si elle doit ouvrir le volet sur les AS pour réussir, revoir la légende courte. Refaire ensuite le parcours au clavier, à 320 px, au zoom 200 %, dans les deux thèmes et avec les animations réduites.

### Repères dans la version relue

- `src/routes/projets/orion.tsx:57–70` — consigne actuelle et origine des données.
- `src/components/network-demo.tsx:528–555,605,619–798` — recherche, noms masqués sur mobile, chronologie, légende et actions.
- `src/content/orion.ts:75–86,140–173,175–199` — connexions domestiques, étapes reconstituées et textes du projet.
- `e2e/orion.spec.ts:118–134` — scénario boîtier Asus, deux PC et télévision.
- `design/DESIGN.md` — règles Braise, notamment §7.2, §9.6 et §10.
