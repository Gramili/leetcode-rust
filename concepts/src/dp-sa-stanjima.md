---
title: State machine DP
serbian: DP sa stanjima
summary: Dinamičko programiranje u kom se za svaki korak pamti po jedan najbolji rezultat za svako od nekoliko stanja, na primer „drži akciju“ i „ne drži“.
related: dinamicko-programiranje, konacni-automat, jedan-red-tabele, pohlepni-izbor, kadaneov-algoritam, gruba-sila, memoizacija, dp-na-stablu
---
## Ideja

Mnogi zadaci prolaze kroz niz korak po korak (dane, slova, polja), a u svakom koraku se donosi odluka. Šta se sme sledeće zavisi od toga **u kakvom se stanju** sada nalazi: da li se drži akcija, koliko je trgovina već obavljeno, da li je juče bila pauza.

Takvih stanja je obično malo, dva, četiri, desetak. Za svako se pamti jedan broj: najbolji rezultat koji se može imati ako se posle ovog koraka nalazi baš u tom stanju. Sledeći korak se računa samo iz tih brojeva.

```niz
cena     | 1 4 3 6 2 7
ne drži  | 0 3 3 {6} 6 {11}
drži     | -1 -1 0 0 {4} 4
```

Ovo je [dinamičko programiranje](pojam:dinamicko-programiranje) čija tabela ima po jedan red za svako stanje i po jednu kolonu za svaki korak. Pošto kolona zavisi samo od prethodne, dovoljno je pamtiti jednu, kao u [jednom redu tabele](pojam:jedan-red-tabele).

## Kako se postavlja

Tri pitanja vode do rešenja:

1. **Koja su stanja?** Sve što utiče na to šta se sme dalje, a ništa više. Za berzu sa neograničenim trgovinama: drži, ne drži.
2. **Kako se prelazi iz stanja u stanje?** Svaka strelica je jedna odluka: kupi, prodaj, čekaj. Uz strelicu ide i šta ona donese ili košta.
3. **Šta je na početku, a šta je odgovor?** Pre prvog koraka je obično dozvoljeno samo jedno stanje; ostala dobiju „nemoguće“.

```rust
fn max_profit(prices: &[i32]) -> i32 {
    // Pre prvog dana se akcija ne drži; „drži“ je nemoguće.
    let (mut free, mut hold) = (0, i32::MIN / 2);
    for &price in prices {
        // Oba nova stanja iz oba stara: prodaj ili čekaj, kupi ili čekaj.
        (free, hold) = (free.max(hold + price), hold.max(free - price));
    }
    free
}

assert_eq!(max_profit(&[1, 4, 3, 6, 2, 7]), 11);
assert_eq!(max_profit(&[7, 6, 4, 3, 1]), 0);
```

`i32::MIN / 2` znači „nemoguće“, a ostavlja mesta za račun bez prekoračenja. Ovde bi radio i sam `i32::MIN`, jer se cena na „drži“ samo dodaje. Ali čim neki prelaz od nemogućeg stanja nešto oduzme, na primer proviziju, `i32::MIN` bi prešao granicu opsega.

## Zašto je tačno

Neka su dve strategije posle istog koraka u istom stanju. Od tog trenutka imaju potpuno iste mogućnosti, pa će ona koja sada ima više i na kraju imati više, ma šta se dalje radilo. Zato od svih strategija u jednom stanju vredi pamtiti samo najbolju.

Tu je ključ izbora stanja: ako bi dve strategije sa „istim“ stanjem ipak imale različite mogućnosti, stanje je izabrano preusko. Na primer, kad je broj trgovina ograničen, „drži“ nije dovoljno; mora se znati i koliko je trgovina već iskorišćeno.

## Više stanja: brojanje

Kad su dozvoljene najviše dve trgovine, stanja su četiri, poređana u lanac: posle prve kupovine, posle prve prodaje, posle druge kupovine, posle druge prodaje.

```rust
fn two_trades(prices: &[i32]) -> i32 {
    let (mut buy1, mut sell1) = (i32::MIN, 0);
    let (mut buy2, mut sell2) = (i32::MIN, 0);
    for &p in prices {
        buy1 = buy1.max(-p);
        sell1 = sell1.max(buy1 + p);
        buy2 = buy2.max(sell1 - p);
        sell2 = sell2.max(buy2 + p);
    }
    sell2
}

assert_eq!(two_trades(&[3, 3, 5, 0, 0, 3, 1, 4]), 6);
assert_eq!(two_trades(&[1, 7, 2, 9]), 13);
```

Za najviše k trgovina stanja ima 2k, a vreme je O(k · n). Više od n/2 trgovina nikad ne treba, jer svaka troši bar dva dana. Ceo lanac za proizvoljno k je u zadatku [Best Time to Buy and Sell Stock IV](problem:0188#stanja), a tamo se vidi i kako se broj stanja vraća na dva, pomoću [kazne umesto ograničenja](pojam:kazna-umesto-ogranicenja).

## Isti obrazac, druga pravila

Ista dva stanja, sa malom izmenom prelaza, rešavaju i druge varijante:

- **Provizija po trgovini:** pri prodaji se oduzme provizija, `hold + price - fee`.
- **Dan pauze posle prodaje:** treće stanje „upravo prodao“, iz kog se sutra može samo u „ne drži“. To je zadatak [sa danom pauze](problem:0309#stanja).
- **Najveći proizvod dela niza:** stanja su „najveći“ i „najmanji“ proizvod koji se završava ovde, jer negativan broj zamenjuje uloge.

To je u suštini [konačni automat](pojam:konacni-automat) kome se uz svako stanje pamti i najbolji broj.

## Kada redosled naredbi smeta

U lancu od četiri stanja svaka naredba koristi vrednost koju je prethodna **već promenila** za isti dan. To znači „kupi i prodaj istog dana“, što donosi 0 i ne smeta. Ali kad prelaz košta (provizija) ili ima pauzu, isti dan ne sme da se iskoristi dvaput. Tada se nove vrednosti računaju iz kopije starih, ili dodelom torke kao u prvom primeru.

## Stanja kao krajnosti

Stanje ne mora da bude odluka („držim“, „ne držim“). Ponekad je to samo **druga mera** istog dela. Kod najvećeg proizvoda neprekidnog dela pamti se najveći i najmanji proizvod koji se završava na ovom mestu. Najmanji izgleda beskorisno, ali negativan broj ga jednim množenjem pretvori u najveći:

```rust
fn max_product(nums: &[i32]) -> i32 {
    let (mut best, mut high, mut low) = (nums[0], nums[0], nums[0]);
    for &x in &nums[1..] {
        // Oba proizvoda se računaju iz starih vrednosti, pre izmene.
        let (a, b) = (high * x, low * x);
        (high, low) = (x.max(a).max(b), x.min(a).min(b));
        best = best.max(high);
    }
    best
}

assert_eq!(max_product(&[-2, 3, -4]), 24);
assert_eq!(max_product(&[2, 3, -2, 4]), 6);
```

Pravilo je isto kao kod odluka: za svako stanje jedan broj, i svaki novi se računa samo iz starih. [Maximum Product Subarray](problem:0152#najveci_i_najmanji) prikazuje oba reda korak po korak.

## Kad koraci čine stablo

Isti postupak radi i kad posle jednog koraka slede dva nezavisna nastavka. Tada se brojevi svakog stanja skupljaju iz oba deteta. Više o tome je na stranici [DP na stablu](pojam:dp-na-stablu), a na delu u zadatku [House Robber III](problem:0337#dva_zbira).

## Kada ne pomaže

- **Kad je stanja mnogo.** Ako stanje mora da pamti, recimo, skup već posećenih mesta, stanja ima eksponencijalno mnogo. Tada je to [bitmaska](pojam:bitmaska) ili pretraga.
- **Kad postoji direktna formula.** Bez ograničenja broja trgovina dovoljno je sabrati sve dnevne poraste cene; to je [pohlepni izbor](pojam:pohlepni-izbor) i brži je od dva stanja.

## Gde se vidi na delu

- [Dva stanja, drži i ne drži](problem:0122#stanja): tabela sa dva reda, i strelice koje pokazuju iz kog stanja je stigao najbolji broj.
- [Četiri stanja za dve trgovine](problem:0123#stanja): lanac kupovina i prodaja.
- [Tri stanja sa pauzom](problem:0309#stanja): zabrana „sutra ne sme“ postaje stanje iz kog nema strelice u kupovinu.
- [Najveći i najmanji proizvod](problem:0152#najveci_i_najmanji): dva stanja nisu odluke, nego krajnosti. Pamti se najveći i najmanji proizvod koji se završava na ovom mestu, jer negativan broj zameni njihove uloge.
- [Bojenje kuća](problem:0256#tri_zbira): stanje je boja poslednje kuće, a prelaz je dozvoljen samo između različitih boja. Najkraći primer sa tri stanja, i sa zamkom oko redosleda upisa.
- [Bojenje kuća u k boja](problem:0265#dva_najmanja): stanja ima k, a prelaz u svako čita sva ostala. Umesto k zbirova dovoljna su dva najmanja, i posao po kući padne sa k² na k.
- [Bojenje ograde](problem:0276#dva_broja): boje su ravnopravne, pa stanje nije boja, nego samo da li se ponovila. Dva broja se sabiraju, a ne porede, jer se traži koliko načina ima.
- [Kuće u krugu](problem:0213#jedan_prolaz): stanje je odluka sa samog početka. Jedan račun zna za prvu kuću, a drugi se pravi da ne postoji.
