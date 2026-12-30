---
title: Sign as a marker
serbian: Oznaka u znaku broja
summary: Minus na mestu v − 1 znači „broj v je viđen“. Niz tako služi kao sopstvena tabela, bez dodatne memorije.
related: ciklicna-zamena, direktno-adresiranje, izmena-u-mestu, unsigned-abs, hes-tabela, niz, oznake-u-prvom-redu-i-koloni
---
## Ideja

Za pitanje „koji su brojevi od 1 do n viđeni“ dovoljna je tabela od n polja sa „da“ ili „ne“. Ako su svi brojevi u nizu pozitivni, takva tabela već postoji: to su **znakovi** samih brojeva. Svi su plus, dakle svuda piše „ne“.

Kad se naiđe na broj v, broj na mestu v − 1 dobije minus. Njegova vrednost se time ne gubi, jer se uvek može pročitati bez znaka.

```niz
početak, brojevi 1 do 5 | [3] 1 4 4 2
viđen 3, mesto 2        | 3 [1] {-4} 4 2
viđen 1, mesto 0        | {-3} 1 [-4] 4 2
viđen 4, mesto 3        | -3 1 -4 {-4} 2
viđen 4 opet            | -3 1 -4 {-4} [2]
viđen 2, mesto 1        | -3 {-1} -4 -4 (2)
```

Na kraju je bez minusa samo mesto 4, a ono pripada broju 5. Dakle, 5 nedostaje.

```rust
/// Brojevi moraju da budu između 1 i n. Vraća one kojih nema.
fn missing(mut numbers: Vec<i32>) -> Vec<usize> {
    for i in 0..numbers.len() {
        let place = numbers[i].unsigned_abs() as usize - 1;
        numbers[place] = -numbers[place].abs();
    }
    (1..=numbers.len()).filter(|&v| numbers[v - 1] > 0).collect()
}

assert_eq!(missing(vec![3, 1, 4, 4, 2]), [5]);
assert_eq!(missing(vec![2, 1]), []);
```

## Dva podatka u jednom polju

Na svakom mestu istovremeno stoje dve nezavisne stvari:

- **vrednost bez znaka** je broj iz ulaza, koji tek treba da se obradi ili je već obrađen;
- **znak** kaže da li je negde u nizu viđen broj koji pripada tom mestu.

Iz toga slede dva pravila. Pri čitanju se znak uvek odbacuje. Pri upisu se menja samo znak, i to na minus, bez obzira na to kakav je bio.

Drugo pravilo je razlog za `-x.abs()` umesto `-x`. Kod ponovljenog broja bi `-x` minus vratilo na plus, i broj bi izgledao kao da nije viđen:

```rust
let marked = -4;
assert_eq!(-marked, 4); // oznaka je nestala
assert_eq!(-i32::abs(marked), -4); // oznaka ostaje
```

Nekad je baš to korisno. Ako se oznaka menja pri svakom pojavljivanju, plus na kraju znači „paran broj puta“.

## Čitanje usput i čitanje na kraju

Od pitanja zavisi kada se oznaka čita:

- **Ko se ponavlja** se zna pri susretu: ko na svom mestu zatekne minus, drugi je primerak. Dovoljan je jedan prolaz, kao u zadatku [Find All Duplicates in an Array](problem:0442#oznake).
- **Ko nedostaje** se zna tek kad je ceo niz pročitan, pa posle označavanja ide još jedan prolaz, kao u zadatku [Find All Numbers Disappeared in an Array](problem:0448#oznake). Tada odgovor može da se upiše na početak istog niza, jer su oznake levo od čitača već potrošene.

## Kad ulaz ima i negativne brojeve

Znak je slobodan samo ako ništa ne znači. Ako u ulazu ima negativnih ili nula, prvo moraju da se uklone. Upiše se neki pozitivan broj koji ne označava ništa, na primer n + 1:

```rust
let mut numbers = vec![3, 0, -7, 1];
let out_of_range = numbers.len() as i32 + 1;
for x in &mut numbers {
    if *x <= 0 {
        *x = out_of_range;
    }
}
assert_eq!(numbers, [3, 5, 5, 1]);
```

Posle toga je svaki minus u nizu naša oznaka. Broj n + 1 pri obradi otpada proverom granice. Ovako radi izabrano rešenje za [First Missing Positive](problem:0041#oznake).

Nula nije dobra zamena, jer nema znak: `-0` je i dalje `0`, pa takvo mesto ne bi moglo da dobije oznaku.

## Zašto ne posebna tabela

Posebna tabela je jednostavnija, ne menja ulaz i samo označavanje je u njoj obično brže. Oznaka u znaku ima smisla samo kad je stalna dodatna memorija uslov, ili kad je niz toliko velik da za još jedan nema mesta.

Isto radi i [ciklična zamena](pojam:ciklicna-zamena), koja umesto znaka menja raspored. Ona je bolja kad su brojevi bez znaka, ili kad posle treba znati i koji su brojevi suvišni.

## Složenost

Vreme je O(n): jedan prolaz za oznake i jedan za čitanje rezultata. Memorija je O(1).

## Na šta paziti

- **Čitanje bez uklanjanja znaka.** Broj koji je ranije dobio oznaku bi izgledao kao negativan i bio bi preskočen, ili bi kao mesto u nizu prekinuo program.
- **Najmanji `i32`.** Njegova apsolutna vrednost ne staje u `i32`. Zato se koristi [unsigned_abs](pojam:unsigned-abs), ili se takvi brojevi uklone pre označavanja.
- **Ulaz ostaje izmenjen.** Kad su u početku svi pozitivni, niz se vraća jednim prolazom sa `abs()`. Ako su negativni prepisani, povratka nema.
- **Samo jedan bit.** Znak može da kaže „viđen“ ili „nije viđen“. Za broj pojavljivanja treba drugi način, na primer dodavanje broja većeg od n.
