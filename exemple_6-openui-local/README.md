# Exemple 6 - OpenUI local

Objectif pedagogique: montrer la Generative UI avec OpenUI Lang, sans backend, sans CopilotKit et sans AG-UI.

L agent local analyse une requete, choisit une intention, genere une chaine OpenUI Lang, puis le frontend la rend avec le SDK officiel `@openuidev/react-lang`.

## Ce que l exemple illustre

- OpenUI Lang remplace une structure JSON declarative par un langage compact ligne par ligne.
- La library OpenUI limite les composants que l agent peut composer.
- Le renderer officiel parse la chaine OpenUI Lang et la transforme en composants React.
- Le panneau de droite permet d inspecter le langage brut, l intention et le resultat de parsing.

## Lancer

```bash
npm install
npm run dev
```

Le serveur Vite ecoute sur `http://127.0.0.1:5178`.

## Requetes utiles

- `Affiche le produit hp-102.`
- `Afficher tous les casques.`
- `Compare tous les casques dans un tableau.`
- `Prepare un devis pour hp-101 et hp-102.`
- `Explique OpenUI.`

## Place dans la progression

`exemple_4` montre une logique A2UI locale.

`exemple_6` montre la meme idee avec OpenUI Lang: l agent ne renvoie pas du JSX ni du JSON profond, mais un programme compact que le renderer transforme en UI.
