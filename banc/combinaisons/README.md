Combinaisons de référence : des fichiers `*.json` relus par le rituel à chaque mesure (lignes `combinaisons:`).

Un fichier décrit une combinaison et ce que les livrets en disent :

```json
{ "combinaison": { "<axe>": "<valeur>" }, "permise": true, "etapes": ["<id>", "<id>"] }
```

`combinaison` porte une valeur par axe de `AXES`. `permise` dit si elle se joue. `etapes`, facultatif et réservé aux
combinaisons permises, donne les `id` des étapes de la mise en place, dans l'ordre. Voir le `README.md` du banc.

Le dossier est vide pour l'instant : les premières références viendront avec les règles.
