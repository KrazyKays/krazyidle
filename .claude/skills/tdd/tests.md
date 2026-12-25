# Bons et mauvais tests (Vitest)

Adapté de Matt Pocock (voir `.claude/CREDITS.md`).

## Bon : comportement observable
```ts
test('une vie sans trait dure 60 s', () => {
  const s = newGame(0, 1);
  expect(lifeDuration(s, { ...s.hero, traits: [] })).toBe(60);
});
```
Interface publique uniquement, décrit le QUOI, une assertion logique.

## Mauvais : détail d'implémentation
```ts
test('endLife appelle legacyFor', () => {
  const spy = vi.spyOn(interne, 'legacyFor');
  endLife(s, rt);
  expect(spy).toHaveBeenCalled();
});
```
Signaux : mock d'un module interne, nombre ou ordre d'appels, nom qui décrit le COMMENT.

## Mauvais : tautologique
```ts
test('l’Héritage suit la valeur de la vie', () => {
  expect(heritage(540)).toBe(Math.floor(Math.cbrt(540 / 20))); // recalcule comme le code
});
```
## Bon : attendu indépendant
```ts
test('l’Héritage suit la valeur de la vie', () => {
  expect(heritage(540)).toBe(3);
});
```

## Hasard et temps
Utiliser une graine (`newGame(0, 1)`, `new Rng(42)`) et un `dt` explicite plutôt que `Math.random()` / l'horloge réelle : les tests restent déterministes.
