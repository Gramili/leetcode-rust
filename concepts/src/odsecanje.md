---
title: Pruning
serbian: Odsecanje
summary: Pre ulaska u granu pretrage proveri da li ona uopšte može da uspe. Što je pitanje bolje, to je manje uzaludnog rada, ali i pitanje košta.
related: vracanje-unazad, rekurzija, kombinacije, problem-ranca, sortiranje, gruba-sila, n-dama, simetrija, pretraga-u-dubinu, eliminacija-kandidata, minimaks
---
## Šta je

Pretraga koja isprobava sve mogućnosti liči na stablo: svaki izbor je grana, a iz nje se granaju sledeći izbori. Odsecanje je odluka da se u neku granu **ne uđe**, jer se unapred zna da iz nje ne može da izađe ništa korisno.

Dobitak nije u jednom preskočenom koraku, nego u svemu ispod njega. Ako svaki izbor ima deset nastavaka, a ostalo je još pet izbora, jedna odsečena grana štedi sto hiljada listova.

Osnovni oblik, provera pre rekurzivnog poziva, prikazan je na stranici [Vraćanje unazad](pojam:vracanje-unazad). Ovde je reč o tome **šta sve može da se pita**, koliko to košta i kada je bezbedno.

## Uslov koji svako odsecanje mora da ispuni

Odsecanje sme da odbaci granu samo ako ona **sigurno** nema rešenja. Pitanje zato sme da greši samo na jednu stranu:

- kaže „možda“, a rešenja nema: izgubljeno je malo vremena;
- kaže „nikako“, a rešenje postoji: rezultat je **pogrešan**.

Zato se uvek pita nešto što je **neophodno** za rešenje. Ako neophodan uslov nije ispunjen, kraj. Ako jeste, to još ništa ne garantuje i pretraga ide dalje.

## Tri pitanja, sve bolja

Neka se traže kombinacije sa zadatim zbirom, od pozitivnih brojeva, a svaki sme da se uzme više puta. Pre svakog izbora može da se pita:

1. **Da li ovaj broj staje?** Gleda se samo jedan korak unapred.
2. **Da li staje ijedan od preostalih?** Ako su brojevi sortirani, dovoljno je pogledati prvi: kad on ne staje, ne staje nijedan. Umesto jedne grane otpada ceo ostatak petlje.
3. **Da li ostatak može tačno da se složi?** Ovo je pravo pitanje, jer se na njega odgovara za celu granu, do dna.

Prva dva su jeftina, ali kratkovida. Za brojeve 4, 6 i 8 i zbir 21 oba dugo govore „može“, iako od parnih brojeva neparan zbir ne nastaje nikad.

Sledeći kod broji pozive za drugo i treće pitanje:

```rust
/// Vraća (broj rešenja, broj poziva). Brojevi su sortirani.
fn plain(nums: &[usize], left: usize) -> (u32, u32) {
    if left == 0 {
        return (1, 1);
    }
    let (mut found, mut calls) = (0, 1);
    for (i, &x) in nums.iter().enumerate() {
        if x > left {
            break; // drugo pitanje: ne staje ni ovaj ni ijedan veći
        }
        let (f, c) = plain(&nums[i..], left - x);
        found += f;
        calls += c;
    }
    (found, calls)
}

/// Isto, ali can[i][s] kaže da li se s može složiti od nums[i..].
fn informed(nums: &[usize], can: &[Vec<bool>], left: usize) -> (u32, u32) {
    if left == 0 {
        return (1, 1);
    }
    let (mut found, mut calls) = (0, 1);
    for (i, &x) in nums.iter().enumerate() {
        // treće pitanje: da li ostatak uopšte može da se složi
        if x <= left && can[i][left - x] {
            let (f, c) = informed(&nums[i..], &can[i..], left - x);
            found += f;
            calls += c;
        }
    }
    (found, calls)
}

fn table(nums: &[usize], target: usize) -> Vec<Vec<bool>> {
    let mut can = vec![vec![false; target + 1]; nums.len() + 1];
    can[nums.len()][0] = true;
    for i in (0..nums.len()).rev() {
        for s in 0..=target {
            let x = nums[i];
            can[i][s] = can[i + 1][s] || (s >= x && can[i][s - x]);
        }
    }
    can
}

let nums = [4, 6, 8];

// Neparan zbir: rešenja nema, a pitanje „da li staje“ to ne vidi.
assert_eq!(plain(&nums, 21), (0, 23));
assert_eq!(informed(&nums, &table(&nums, 21), 21), (0, 1));

// Kad rešenja ima, treće pitanje ide samo putevima do njih.
assert_eq!(plain(&nums, 20), (5, 23));
assert_eq!(informed(&nums, &table(&nums, 20), 20), (5, 14));
```

Na delu se razlika vidi u zadatku [Combination Sum](problem:0039#dostizni), gde je cela tabela spakovana u bitove, i u zadatku [Combination Sum II](problem:0040#dostizni).

## Savršeno pitanje menja složenost

Obično odsecanje samo smanji broj koraka, a najgori slučaj ostane isti. Treće pitanje radi nešto više. Ono je **tačno**, a ne samo neophodno: kaže „može“ samo kad rešenje zaista postoji.

Tada svaki poziv vodi do bar jednog rezultata. Ako rezultata ima `K`, a put do svakog je dug najviše `h`, poziva je najviše `h · K`, i još početni. Vreme zavisi od veličine odgovora, a ne od veličine prostora koji se pretražuje.

Takvo pitanje postoji samo kad ima jeftin odgovor. Ovde ga ima jer zavisi od dve male stvari: od kog broja se bira i koliko nedostaje. Kod [ispravnih zagrada](problem:0022#vracanje) je još lakše: dovoljno je uporediti dva brojača, pa uzaludnih grana uopšte nema.

Tačan odgovor nekad daje i obična formula. U zadatku [Combination Sum III](problem:0216#vracanje) preostale cifre su uzastopni brojevi, pa se od njih može dobiti **svaki** zbir između najmanjeg i najvećeg. Dva poređenja su tada dovoljna, bez ikakve tabele. Čim među brojevima ima rupa, isto pitanje je opet samo neophodno.

Još kraće je u zadatku [Factor Combinations](problem:0254#do_korena): kad je kvadrat kandidata veći od ostatka, nema ga više šta da pomnoži. Svaki poziv je tamo nastao posle jednog upisanog rezultata, pa ih nema više nego rezultata, i još početni.

Suprotan primer je [Scramble String](problem:0087#slova). Pitanje „imaju li delovi ista slova“ je samo neophodno. Na običnim rečima preskoči skoro sve, a kad se slova ponavljaju, broj poziva opet naglo raste.

## Pitanje takođe košta

Svako odsecanje se plaća, i to na svakom čvoru, i onda kad ništa ne odseče. Isplati se kad važi bar jedno:

- odgovor je samo jedno poređenje;
- odgovor se priprema **jednom**, pre pretrage, a posle se samo čita;
- odsečeni deo je mnogo veći od cene pitanja.

Pravilo koje pomaže: jeftina pitanja prvo, skupa posle, a sve što ne zavisi od trenutnog stanja izračunati unapred.

## Red kojim se bira

Isto pitanje odseca više ako se nezgodni izbori naprave ranije. Grana odsečena blizu korena je velika, a ona pri dnu je sitna. Zato se često počinje od onoga što ima **najmanje** mogućnosti.

Sortiranje ima istu ulogu. Kad brojevi rastu, prvi koji ne staje završava petlju, pa `continue` postaje `break`:

```rust
let left = 7;
let sorted = [2, 3, 5, 8, 9, 12, 40];

let mut looked = 0;
for x in sorted {
    looked += 1;
    if x > left {
        break;
    }
}
assert_eq!(looked, 4); // 9, 12 i 40 se i ne pogledaju
```

Bez sortiranja bi isti `break` bio greška, jer iza prevelikog broja može da stoji mali.

## Odsecanje po najboljem do sada

Kad se ne traže sva rešenja nego samo najbolje, postoji još jedno pitanje: **može li ova grana da pobedi ono što već imam?** Ako ni u najboljem slučaju ne može, nema razloga da se uđe. Taj postupak se na engleskom zove *branch and bound*.

```rust
/// Najmanje brojeva sa zadatim zbirom; best je najbolje do sada.
fn fewest(nums: &[u32], left: u32, used: u32, best: &mut u32) {
    if left == 0 {
        *best = used.min(*best);
        return;
    }
    let Some((&x, rest)) = nums.split_first() else {
        return;
    };
    // Najveći preostali je x, pa treba bar left / x brojeva, naviše.
    if used + left.div_ceil(x) >= *best {
        return;
    }
    if x <= left {
        fewest(nums, left - x, used + 1, best);
    }
    fewest(rest, left, used, best);
}

let mut best = u32::MAX;
fewest(&[7, 5, 1], 18, 0, &mut best); // brojevi opadaju
assert_eq!(best, 4); // 7 + 5 + 5 + 1
```

Procena mora da bude **optimistična**: sme da obeća bolje nego što će biti, ali nikad gore. Inače odbaci i najbolje rešenje.

U zadatku [Minimum Unique Word Abbreviation](problem:0411#odsecanje) donja granica je sama dužina započete skraćenice: novo zadržano slovo je može uvećati ili ostaviti istom, ali nikad skratiti. Čim nije kraća od najbolje nađene, cela grana otpada.

Optimistična procena se često dobija iz **lakše verzije istog zadatka**. U zadatku [Zuma Game](problem:0488#granica) grupe kuglica nestaju čim ih je tri, i to se ne može odložiti. Kad bi moglo, najmanji broj kuglica bi se računao tačno i brzo. Lakša igra nikad ne traži više od prave, pa njen odgovor služi kao donja granica. U istom zadatku se vidi i razlika između [pravila koje je samo provereno](problem:0488#odsecanje) i granice koja je dokazana.

## Zamke

- **Odsecanje koje se oslanja na pretpostavku.** „Zbir je već prevelik, dakle kraj“ važi samo ako nema negativnih brojeva. Sa njima zbir može i da se smanji.
- **`break` umesto `continue`.** `break` tvrdi da ne valja ni ovaj ni ijedan sledeći izbor. Ako važi samo za ovaj, rešenja se gube bez ikakve poruke.
- **Duplikati nisu isto.** [Preskakanje jednakih](pojam:preskakanje-duplikata) takođe ne ulazi u granu, ali iz drugog razloga: u njoj rešenja ima, samo su već nađena.
- **Merenje na jednom primeru.** Na ulazu gde skoro svaka grana uspeva odsecanje nema šta da odseče. Meri i ulaz bez ijednog rešenja, jer se tu vidi najveća razlika.

Najbolja provera ispravnosti je pretraga bez ikakvog odsecanja, na malim slučajnim ulazima. Rezultat mora da bude isti, samo sporiji.

Kod [n dama](pojam:n-dama) za n = 9 ostane 8.393 postavljanja, umesto 362.880 potpunih tabli.

Najkraći primer je u zadatku [Combinations](problem:0077#vracanje): celo odsecanje je u gornjoj granici petlje, jer se broj posle koga ne bi ostalo dovoljno većih ni ne proba.

Isto tako može da se odseca po **dužini ostatka**. U zadatku [Restore IP Addresses](problem:0093#vracanje) preostali delovi adrese primaju najmanje po jednu, a najviše po tri cifre. Ako je ostatak kraći ili duži od toga, grana se napušta bez ijedne dalje provere. [Izabrano rešenje](problem:0093#tri_duzine) ide i korak dalje: takvu dužinu ni ne bira.

Odsecanje može da bude i **sve jače dok pretraga traje**. U zadatku [Word Search II](problem:0212#skracivanje) se iz stabla reči skida svaka grana u kojoj je sve već nađeno, pa se isti putevi ne obilaze ponovo. Tamo se vidi i kada ni to ne pomaže: kad reč ne postoji, nema šta da se skine.
