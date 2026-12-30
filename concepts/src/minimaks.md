---
title: Minimax
serbian: Minimaks
summary: Izbor sa najmanjim najgorim ishodom. Smenjuju se onaj ko bira najmanje i protivnik, ili okolnost, koji uvek odgovara najgorim.
related: teorija-igara, dajkstrin-algoritam, dp-po-intervalima, memoizacija, odsecanje, dinamicko-programiranje, rekurzija, monotoni-red
---
## Ideja

Treba izabrati nešto, a ishod ne zavisi samo od tog izbora. Postoji i drugi deo, na koji ne možeš da utičeš: potez protivnika, zamišljen broj, podaci koji će stići. Pitanje glasi: koji izbor je najbolji **ako se posle njega desi najgore**?

Odgovor se računa u dva koraka:

1. za svaki svoj izbor nađi najgori ishod, dakle **najveću** cenu;
2. od tih najgorih uzmi **najmanju**.

Otuda i ime, od *minimum* i *maximum*: najmanji od najvećih.

## Slika

Tri izbora, i za svaki tri moguća ishoda. Brojevi su cene. Narandžast je najgori ishod u redu, a zelen je najmanji među najgorima:

```niz
izbor A | 2 (9) 4
izbor B | 5 {6} 5
izbor C | 1 1 (8)
```

Izbor C ima najbolje pojedinačne ishode, a i najmanji prosek. Izbor B ipak ima najmanji najgori: ma šta se desilo, cena nije preko 6. Minimaks bira B.

```rust
let outcomes = [[2, 9, 4], [5, 6, 5], [1, 1, 8]];
let worst = outcomes.map(|row| row.into_iter().max().unwrap());
assert_eq!(worst, [9, 6, 8]);
assert_eq!(worst.iter().min(), Some(&6));
```

Obrnut redosled, najveći od najmanjih, daje drugi broj i odgovara na drugo pitanje: tada se bira **pošto** se ishod sazna. Ko bira kasnije, zna više, pa mu nikad nije gore.

## Više poteza zaredom

Kad posle ishoda sledi nov izbor, pravilo se primenjuje na svakom nivou. Najzgodnije je kao rekurzija: cena stanja je najmanje, po mojim izborima, od najvećeg, po odgovorima protivnika, od cene onoga što ostane.

Primer iz zadatka [Guess Number Higher or Lower II](problem:0375#zadatak): pogađa se broj od `low` do `high`, a svaki promašaj košta koliko i pitani broj. Pitanje se bira, a stranu na kojoj je zamišljeni broj bira protivnik.

```rust
fn cost(low: u32, high: u32) -> u32 {
    if low >= high {
        return 0; // jedan broj je poznat i bez pitanja
    }
    (low..=high)
        .map(|x| {
            // protivnik bira skuplju stranu
            x + cost(low, x - 1).max(cost(x + 1, high))
        })
        .min() // a pitanje biramo mi
        .unwrap()
}

assert_eq!(cost(1, 2), 1);
assert_eq!(cost(1, 8), 12);
```

Za brojeve od 1 do 8 izgleda ovako. Prvi red je pitani broj, a druga dva su cene strana:

```niz
prvo pitanje    | 1 2 3 4 [5] 6 7 8
manji od njega  | 0 0 1 2 4 6 (8) (10)
veći od njega   | (12) (12) (12) (12) (7) (7) 0 0
u najgorem      | 13 14 15 16 {12} 13 15 18
```

Sredina, 4, nije najbolje prvo pitanje: desna strana ima veće brojeve, pa je skuplja. Najbolje je mesto na kom se cene dve strane približe.

## Zašto je tačno

Zaključak ide od kraja ka početku.

- **Dovoljno je.** Ako se uvek igra izabrani potez, cena ne može da pređe izračunatu: u svakom koraku je računato na najskuplji odgovor, a stvarni je takav ili jeftiniji.
- **Manje nije moguće.** Za svaki drugi prvi potez postoji odgovor koji košta bar toliko. Protivnik ga samo treba da izabere.

Obe rečenice važe samo ako je izračunata cena onoga što ostaje tačna. Za najkraća stanja se zna odmah, a duža se sastavljaju od kraćih.

## Protivnik ne mora da postoji

U zadatku sa pogađanjem broja niko ne igra protiv nas: broj je zamišljen unapred. Ipak se računa kao da ga neko bira usput, tako da nam bude najgore. Razlog je reč „sigurno“. Plan mora da uspe za **svaki** broj, a cena plana je ona za najnepovoljniji.

Isto pitanje se krije iza svakog „u najgorem slučaju“. [Binarna pretraga](pojam:binarna-pretraga) je minimaks u kom svako pitanje košta jednako. Tada je skuplja strana ona sa više mogućnosti, pa je najbolje podeliti ih na pola.

## Kad se dobija i gubi u istoj igri

U igrama u kojima jedan dobija tačno ono što drugi gubi nisu potrebne dve funkcije, jedna za najmanje i jedna za najveće. Vrednost se uvek gleda iz ugla onoga ko je na potezu, a protivnikova se oduzme. Taj zapis se zove **negamaks**. Primer sa uzimanjem brojeva sa kraja reda je na stranici [Teorija igara](pojam:teorija-igara).

Kad ishod može da bude samo pobeda ili poraz, minimaks postaje „postoji potez posle kog protivnik gubi“, kao u zadatku [Nim Game](problem:0292#rekurzija).

## Kako da ne traje predugo

Čista rekurzija prolazi kroz sve nizove poteza. Tri su uobičajena leka:

- **[Memoizacija](pojam:memoizacija) ili tabela.** Isto stanje se ne računa dvaput. U zadatku sa pogađanjem je stanje deo opsega, pa je to [DP po intervalima](pojam:dp-po-intervalima), i [tabela](problem:0375#tabela) zameni eksponencijalno mnogo poziva sa n² / 2 polja.
- **Osobina cena.** Ako jedna strana sa pomeranjem izbora samo poskupljuje, a druga samo pojeftinjuje, ne moraju da se probaju svi izbori. Tako [monotoni red](problem:0375#monotoni_red) skine još jedan stepen.
- **[Odsecanje](pojam:odsecanje).** Kad se već zna izbor sa cenom 10, a kod sledećeg se naiđe na odgovor protivnika od 12, ostali njegovi odgovori ne moraju da se gledaju. Taj izbor je sigurno lošiji.

Poslednje, primenjeno na oba igrača, zove se **alfa-beta odsecanje**. Ovde je samo jedan nivo, i vidi se koliko je ishoda uopšte pogledano:

```rust
/// Najmanji od najgorih, i koliko je ishoda pogledano.
fn best_choice(rows: &[[i32; 3]]) -> (i32, usize) {
    let (mut best, mut seen) = (i32::MAX, 0);
    for row in rows {
        let mut worst = i32::MIN;
        for &outcome in row {
            seen += 1;
            worst = worst.max(outcome);
            if worst >= best {
                break; // već nije bolje od najboljeg, ostalo je svejedno
            }
        }
        best = best.min(worst);
    }
    (best, seen)
}

// Od devet ishoda je pogledano šest.
assert_eq!(best_choice(&[[5, 6, 5], [9, 2, 4], [1, 8, 1]]), (6, 6));
// Isti izbori drugim redom: najbolji je poslednji, i ništa se ne preskoči.
assert_eq!(best_choice(&[[9, 2, 4], [1, 8, 1], [5, 6, 5]]), (6, 9));
```

Koliko se uštedi zavisi od reda kojim se izbori gledaju. Što se dobar izbor nađe ranije, to se od ostalih više preskoči. Zato programi za šah prvo probaju poteze koji obećavaju.

## Šta minimaks ne kaže

- **Prosek.** Izbor sa najmanjim najgorim ishodom ume u proseku da bude skuplji. Ako se isto radi hiljadu puta, a pojedinačna loša vrednost ne boli, prosek je bolja mera.
- **Kolika je verovatnoća najgoreg.** Ishod koji se dešava jednom u milion slučajeva broji se isto kao onaj svakodnevni.
- **Kako igrati protiv protivnika koji greši.** Izračunata vrednost je garancija. Protiv slabijeg protivnika drugi potez može da donese više, ali uz rizik.

## Gde se sreće van igara

- **Rok ili budžet koji ne sme da se probije.** Bira se plan kod kog je najduže moguće trajanje najkraće.
- **Raspodela posla.** Kad se poslovi dele na više mašina, čeka se najopterećenija. Traži se podela kod koje je najveće opterećenje najmanje. Tu protivnika nema, ali je oblik isti, najmanji od najvećih.
- **Put sa najnižom najvišom preprekom.** Bira se put, a „protivnik“ je najviša tačka na njemu. Do te visine stoji i voda u udubini: [Trapping Rain Water II](problem:0407#zadatak). Ne isprobavaju se svi putevi, nego radi [Dajkstrin algoritam](pojam:dajkstrin-algoritam) sa najvećim umesto zbira.
- **Provere sa različitom cenom.** Test sa većim opterećenjem traje duže, pa je bolje ne početi od sredine.

## Zamke

- **Zamenjeni min i max.** Program tada računa šta bi bilo da protivnik pomaže. Rezultat je previše dobar, i na malim primerima se ne vidi. Proveri na primeru u kom su dve strane očigledno nejednake.
- **Sabiranje obe strane.** Desi se samo **jedan** odgovor protivnika, pa se uzima veća cena, a ne zbir.
- **Cena koraka na pogrešnom mestu.** U primeru sa brojevima se x dodaje i levoj i desnoj strani, pa može ispred. Kad cena zavisi od odgovora, mora unutar `max`.
- **Stanje koje se ponavlja.** Ako igra može da se vrati na isto stanje, rekurzija se ne završava. Tada treba ograničiti broj poteza.

## Složenost

Bez pamćenja, za b izbora po potezu i d poteza, broj stanja je reda bᵈ. Sa pamćenjem je to broj različitih stanja puta broj izbora iz jednog. Alfa-beta u najboljem slučaju, uz dobar redosled, svede bᵈ na oko b na d/2, dakle za isto vreme gleda dvostruko dublje.
