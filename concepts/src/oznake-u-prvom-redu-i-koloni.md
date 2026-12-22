---
title: First row and column as markers
serbian: Oznake u prvom redu i koloni
summary: Beleška o svakom redu i svakoj koloni tabele čuva se u samoj tabeli, u poljima čiji sadržaj ionako neće preživeti.
related: matrica, izmena-u-mestu, oznaka-u-znaku, direktno-adresiranje, split-first, mem-take
---
## Čemu služi

Često se o tabeli od m redova i n kolona prvo nešto sazna, pa se tek onda menja: koji redovi imaju nulu, koje kolone su pune, gde je nešto prekršeno. Za to je potrebno m + n beleški.

Obično rešenje su dva pomoćna spiska. Ova tehnika ih izbegava: tabela već ima jednu kolonu sa m polja i jedan red sa n polja, pa oni postanu ti spiskovi. Dodatna memorija je tada stalna.

## Kada to sme

Upis oznake uništi broj koji je bio u polju. Zato je dozvoljen samo ako važi jedno od ovoga:

- taj broj će u rezultatu **ionako biti zamenjen**, i to baš vrednošću kojom se označava;
- broj se prethodno sačuva na drugom mestu;
- u polju ima neiskorišćenog prostora, kao kod [oznake u znaku broja](pojam:oznaka-u-znaku).

Zadatak [Set Matrix Zeroes](problem:0073#prvi_red_kolona) je primer prvog slučaja. Nula u polju briše ceo red i celu kolonu. Ako red r ima nulu, njegovo prvo polje će na kraju biti nula. Može dakle odmah da se upiše, i da do kraja posluži kao poruka „red r se briše“.

```niz
red pre      | 5 6 (0) 7
red posle    | {0}:oznaka 6 (0) 7
vrh kolone 2 | 1 2 {0}:oznaka 4
```

## Kako radi

Postupak ima četiri koraka, i redosled im se ne sme menjati:

1. Zapamti da li **sami** prvi red i prva kolona imaju nulu. Posle upisa oznaka to više ne može da se sazna.
2. Za svaku unutrašnju nulu upiši oznaku na početak njenog reda i na vrh njene kolone.
3. Po oznakama obriši unutrašnja polja.
4. Tek na kraju obriši prvi red i prvu kolonu, ako treba.

```rust
fn set_zeroes(grid: &mut [[i32; 4]; 3]) {
    let first_row = grid[0].contains(&0);
    let first_col = grid.iter().any(|row| row[0] == 0);

    for r in 1..3 {
        for c in 1..4 {
            if grid[r][c] == 0 {
                grid[r][0] = 0;
                grid[0][c] = 0;
            }
        }
    }
    for r in 1..3 {
        for c in 1..4 {
            if grid[r][0] == 0 || grid[0][c] == 0 {
                grid[r][c] = 0;
            }
        }
    }
    if first_row {
        grid[0] = [0; 4];
    }
    if first_col {
        for row in grid.iter_mut() {
            row[0] = 0;
        }
    }
}

let mut grid = [[1, 2, 3, 4], [5, 6, 0, 7], [8, 9, 1, 2]];
set_zeroes(&mut grid);
assert_eq!(grid, [[1, 2, 0, 4], [0, 0, 0, 0], [8, 9, 0, 2]]);
```

## Zašto je ugao poseban

Polje (0, 0) pripada i prvom redu i prvoj koloni. Kao oznaka bi trebalo da odgovori na dva pitanja odjednom, a u njega staje samo jedan odgovor. Zato se prvi red i prva kolona pamte sa strane, u dve promenljive.

Može i sa jednom: ugao bude oznaka za prvi red, a posebno se pamti samo prva kolona. Tada se briše odozdo nagore. Uštedi se jedan `bool`, a kod postaje lakše pokvariti.

## Bolje mesto za oznake

Sva posebna pravila postoje zato što prvi red možda ima brojeve koji su još potrebni. U istom zadatku postoji red za koji se to sigurno zna: **prvi red koji ima nulu**. On će biti obrisan ceo, pa može da posluži kao beležnica za kolone bez ikakvih izuzetaka. Oznake za redove tada ni ne trebaju, jer se red može obrisati čim je pročitan.

Tako radi [izabrano rešenje](problem:0073#red_koji_nestaje). Red se privremeno iznese iz tabele pomoću [mem::take](pojam:mem-take), pa se u njega piše dok se ostali čitaju.

Vredi zapamtiti opšte pitanje: *koji deo ulaza sigurno neće preživeti?* To je mesto za beleške.

## Česte greške

- **Brisanje dok se još traži.** Nule koje su upravo upisane izgledaju kao prave, pa se brisanje širi dok ne nestane cela tabela.
- **Prvi red obrisan prerano.** Svaka njegova nula se tada čita kao oznaka za kolonu.
- **Poseban broj kao oznaka.** Vrednost tipa −1 ili `i32::MIN` je bezbedna samo ako zadatak garantuje da se u ulazu ne pojavljuje.

## Kada ne pomaže

- **Kad ulaz ne sme da se menja.** Tada su potrebni spiskovi.
- **Kad je tabela mala ili se kod često menja.** Dva spiska od nekoliko stotina bajtova su jeftina, a mnogo jasnija.
- **Kad oznaka ne staje u polje.** Za brojanje po redovima, na primer, polje mora da ima dovoljno širok tip.

## Cena

Vreme ostaje O(m · n), isto kao sa spiskovima. Dobija se samo na memoriji: O(1) umesto O(m + n).
