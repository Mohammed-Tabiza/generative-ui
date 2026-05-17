# Exemple 4 - A2UI protocol renderer

Objectif pedagogique: montrer comment une interface peut etre transmise comme un contrat declaratif, puis rendue par un renderer React.

Cet exemple reste volontairement local et minimal. Il ne depend pas d un backend ni d un SDK A2UI officiel: il utilise un mini protocole `mini-a2ui/v0` pour rendre visible les idees centrales.

## Ce que l exemple illustre

- Une requete utilisateur est transformee en intention.
- Le faux agent produit des messages de protocole:
  - `surface.created`
  - `component.upserted`
- Le renderer React ne connait pas le metier. Il sait seulement afficher des composants generiques: `Column`, `Row`, `Card`, `Text`, `Metric`, `Table`, `Button`.
- La partie droite affiche les messages JSON dans des expanders pour inspecter le contrat sans saturer l ecran.

## Lancer

```bash
npm install
npm run dev
```

## Requetes utiles

- `Affiche le produit hp-102.`
- `Afficher tous les casques et la somme totale.`
- `Compare les casques dans un tableau.`
- `Prepare un devis pour hp-101 et hp-102.`
- `Explique le protocole A2UI.`

## Place dans la progression

Apres les exemples 1 a 3, cet exemple introduit une idee plus avancee: au lieu de coder une surface specifique par cas metier, on transmet une description d interface. Cela ouvre la voie a des UI plus flexibles, composables et inspectables.
