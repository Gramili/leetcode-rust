---
title: Game theory
serbian: Teorija igara
summary: Igre u dvoje bez slučajnosti i bez skrivenih podataka. Svako stanje je unapred dobijeno ili izgubljeno za onoga ko je na potezu, i to može da se izračuna.
related: sprag-grandi, memoizacija, rekurzija, dinamicko-programiranje, vracanje-unazad, simetrija, modularna-aritmetika, odsecanje, minimaks
---
## O kakvim igrama je reč

Zadaci sa igrama skoro uvek imaju iste osobine:

- dva igrača vuku poteze naizmenično;
- nema kocke ni izvlačenja karata, i oba vide sve;
- igra se sigurno završava, jer se posle svakog poteza nečega ima manje;
- na kraju je jedan pobednik.

Pitanje glasi „da li prvi pobeđuje ako oba igraju najbolje moguće“. To ne znači da se predviđa jedna partija. Traži se da li prvi ima odgovor na **svaki** potez drugog.

## Pobednička i gubitnička stanja

Svako stanje pripada tačno jednoj vrsti, gledano iz ugla onoga ko je **na potezu**:

- **gubitničko** je ako svaki potez vodi u pobedničko stanje protivnika, ili ako poteza nema (kad pravilo kaže da tada gubi);
- **pobedničko** je ako postoji bar jedan potez posle kog je protivnik u gubitničkom.

Definicija nije simetrična. Za pobedu je dovoljan jedan dobar potez, a za poraz moraju svi da budu loši.

Primer je gomila sa koje se uzimaju 1, 2 ili 3 kamenčića, a pobeđuje ko uzme poslednji. Zelena polja su porazi:

```niz
kamenčića   | {0} 1 2 3 {4} 5 6 7 {8} 9
na potezu   | {ne} da da da {ne} da da da {ne} da
```

## Od definicije do koda

Definicija se prepisuje gotovo doslovno. Jedna funkcija služi za oba igrača, jer uvek odgovara za onoga ko je na redu, a odgovor protivnika se samo okrene:

```rust
fn wins(stones: u32, moves: &[u32]) -> bool {
    moves
        .iter()
        .any(|&m| m <= stones && !wins(stones - m, moves))
}

assert!(!wins(4, &[1, 2, 3]));
assert!(wins(6, &[1, 2, 3]));
assert!(!wins(0, &[1, 2, 3])); // nema poteza: poraz
```

Metod `any` nad praznim spiskom vraća `false`, pa kraj igre ne traži poseban uslov.

Ista stanja se ovako rešavaju mnogo puta. Lek je [memoizacija](pojam:memoizacija), ili petlja od najmanjeg stanja naviše:

```rust
fn outcomes(limit: usize, moves: &[usize]) -> Vec<bool> {
    let mut wins = vec![false; limit + 1];
    for stones in 1..=limit {
        wins[stones] = moves
            .iter()
            .any(|&m| m <= stones && !wins[stones - m]);
    }
    wins
}

let table = outcomes(1_000, &[1, 2, 3]);
assert!((0..=1_000).all(|n| table[n] == (n % 4 != 0)));
```

U zadatku [Nim Game](problem:0292#zadatak) su upoređena tri rešenja: rekurzija, petlja i formula.

## Šta je stanje

Stanje mora da sadrži sve od čega zavisi ishod, i ništa više. Tri česte greške:

- **Nedostaje ko je na redu.** Ako igrači imaju različite poteze (svako pomera svoje figure), ko je na redu pripada stanju. Ako imaju iste, ne pripada.
- **Nedostaje šta je još slobodno.** U zadatku [Can I Win](problem:0464#zadatak) zbir nije dovoljan: do zbira 3 se stiže trojkom, ali i brojevima 1 i 2, a slobodni brojevi su posle toga različiti. Stanje je skup potrošenih brojeva.
- **Ima ga previše.** U zadatku [Flip Game II](problem:0294#poredjenje) ishod ne zavisi od toga gde stoje minusi, nego samo od dužina delova između njih. Za 60 znakova se broj stanja time smanji sa oko 2,5 biliona na manje od milion.

## Kako se nađe obrazac

Kad je stanje jedan broj, ishodi često imaju pravilnost:

1. napiši sporo, ali očigledno tačno rešenje;
2. ispiši ishode za prvih nekoliko desetina stanja;
3. pogledaj na kojim mestima stoje porazi;
4. **dokaži** pravilo: iz svakog navodnog poraza se dolazi samo u navodne pobede, a iz svake navodne pobede može u neki navodni poraz.

Četvrti korak je kratak, a štiti od pravila koje važi samo za prvih dvadeset stanja. Dovoljno je proveriti te dve rečenice, bez igranja ijedne partije.

Sa drugim potezima je i obrazac drugačiji. Kad se uzima 1, 3 ili 4, porazi se ponavljaju na svaka sedam:

```rust
fn outcomes(limit: usize, moves: &[usize]) -> Vec<bool> {
    let mut wins = vec![false; limit + 1];
    for n in 1..=limit {
        wins[n] = moves.iter().any(|&m| m <= n && !wins[n - m]);
    }
    wins
}

let table = outcomes(21, &[1, 3, 4]);
let losing: Vec<usize> = (0..=21).filter(|&n| !table[n]).collect();
assert_eq!(losing, [0, 2, 7, 9, 14, 16, 21]);
```

## Strategije koje se često sreću

**Dopunjavanje.** Protivnik uzme t, a odgovor je k + 1 − t. Zbir dva poteza je uvek isti, pa se gomila smanjuje u jednakim koracima. Na tome počiva formula iz zadatka [Nim Game](problem:0292#ostatak).

**Ogledalo.** Ako stanje ima dve jednake polovine koje ne utiču jedna na drugu, svaki potez protivnika se ponovi u drugoj polovini. Ko ponavlja, uvek ima potez. Zato drugi pobeđuje na tekstu `++++-++++` u zadatku [Flip Game II](problem:0294#zadatak). Više o tome je na stranici [Simetrija](pojam:simetrija).

**Krađa strategije.** Ako prvi ima potez koji nikad ne može da mu naškodi, onda drugi ne može imati pobedničku strategiju, jer bi je prvi preuzeo. Ovo dokazuje **da** prvi pobeđuje, ali ne kaže kojim potezom.

## Kad se igra raspadne na delove

Ako su delovi nezavisni, igrač na svakom potezu bira u kom će delu igrati. Tada „pobeda“ i „poraz“ po delu nisu dovoljni: dve pobede mogu zajedno da daju poraz. Za igre u kojima oba igrača imaju iste poteze svaki deo dobije **broj**, a brojevi se spoje sa XOR. To je [teorema Sprague-Grundy](pojam:sprag-grandi).

## Kad se broje poeni

Neke igre se ne završavaju porazom, nego razlikom u poenima. Tada se umesto da ili ne računa **najbolja razlika** za onoga ko je na potezu. Svoj dobitak se sabira, a protivnikov najbolji rezultat oduzima. Postupak je oblik [minimaksa](pojam:minimaks). Primer je zadatak [Predict the Winner](problem:0486#rekurzija), gde se broj uzima sa jednog od dva kraja reda.

Računanje ponekad nije ni potrebno. Kad u tom zadatku red ima paran broj polja, prvi može da pokupi sva parna ili sva neparna mesta, pa nikad ne gubi. Dokaz [bojenjem](problem:0486#jedan_red) kaže ko pobeđuje, ali ne i za koliko.

```rust
/// Za koliko igrač na potezu može da bude ispred protivnika.
fn lead(coins: &[i32]) -> i32 {
    match coins {
        [] => 0,
        [only] => *only,
        [first, .., last] => {
            let take_first = first - lead(&coins[1..]);
            let take_last = last - lead(&coins[..coins.len() - 1]);
            take_first.max(take_last)
        }
    }
}

assert_eq!(lead(&[1, 5, 2]), -2); // koji god kraj, protivnik uzme 5
assert_eq!(lead(&[1, 5, 233, 7]), 222);
```

Stanje je deo reda, od i do j, pa je ovo [DP po intervalima](pojam:dp-po-intervalima).

Kod velikih igara, kao što je šah, stanja je previše za bilo kakvu tabelu. Tada se gleda samo nekoliko poteza unapred, a grane koje ne mogu da promene odluku se [odsecaju](pojam:odsecanje).

Neke igre imaju samo cenu koju plaća jedan igrač, a drugi, ili okolnost, bira ono što je za njega najgore. Tako je u zadatku [Guess Number Higher or Lower II](problem:0375#zadatak): traži se novac sa kojim se broj sigurno pogađa.

## Kada ne pomaže

- **Ima slučajnosti ili skrivenih karata.** Tada se računa očekivani dobitak, a ne siguran ishod.
- **Stanje može da se ponovi.** Ako igra može da se vrti ukrug, rekurzija ne završava, i postoji treći ishod: nerešeno.
- **Protivnik ne igra najbolje.** Odgovor „prvi gubi“ važi samo protiv protivnika koji ne greši.
- **Igrača je više od dva.** Potez koji šteti jednom protivniku može da pomogne drugom, i podela na pobede i poraze više ne važi.

## Zamke

- **Pogrešan ugao.** Funkcija odgovara za onoga ko je na potezu. Ako se negde protumači kao „da li pobeđuje prvi“, svaki drugi nivo je okrenut naopako.
- **Pohlepa.** Potez koji najviše uzima nije najbolji potez. Od 6 kamenčića uzimanje tri gubi, a uzimanje dva pobeđuje.
- **Ko gubi na kraju.** „Poslednji potez pobeđuje“ i „poslednji potez gubi“ su dve različite igre. Menja se samo ishod praznog stanja, ali od njega zavise svi ostali.

## Složenost

Vreme je broj različitih stanja puta broj poteza iz jednog stanja. Ceo posao je zato u tome da se stanje opiše sa što manje podataka, ili da se nađe obrazac pa da stanja uopšte ne budu potrebna.
