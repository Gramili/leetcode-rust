---
title: Pareto front
summary: Kad se poredi po dve mere, čuvaju se samo mogućnosti od kojih nijedna nije u svemu bolja od druge. Ostale smeju da se odbace.
related: dinamicko-programiranje, dp-unazad, dp-sa-stanjima, odsecanje, sortiranje, retain, reverse, prefiksni-maksimumi, pohlepni-izbor
---
## Problem

Pohlepan izbor i većina tabela zavise od toga da se dve mogućnosti uvek mogu uporediti: ova je bolja, ona otpada. Sa dve mere to više ne važi. Let A je jeftiniji, let B je brži. Dok se ne zna šta je važnije, nijedan ne sme da se odbaci.

Neki ipak smeju. Let C koji je i skuplji i sporiji od A ne bira niko, ma šta mu bilo važno. Kaže se da A **nadmašuje** C. Ono što ostane kad se odbace svi nadmašeni zove se **Pareto front**, po ekonomisti Vilfredu Paretu.

## Kako se nalazi

Ponude su (cena, trajanje), a u obe mere je manje bolje. Poređaj ih po ceni. Svaka tada ima ispred sebe samo jeftinije ili jednako skupe, pa je dovoljno pitati da li je **brža od svih pre nje**:

```niz
cena             | 80 95 110 120 150
trajanje         | 9 6 7 4 4
najbrži do sada  | 9 6 6 4 4
ostaje           | {80} {95} ~110 {120} ~150
```

Ponuda od 110 pada jer je ona od 95 i jeftinija i brža. Ponuda od 150 traje isto koliko i ona od 120, a skuplja je.

```rust
/// Parovi od kojih nijedan nije u svemu bar toliko dobar kao drugi.
fn front(mut offers: Vec<(u32, u32)>) -> Vec<(u32, u32)> {
    // Po ceni, a kod iste cene brži ide prvi.
    offers.sort_unstable();
    let mut fastest = u32::MAX;
    offers.retain(|&(_, hours)| {
        let keep = hours < fastest;
        fastest = fastest.min(hours);
        keep
    });
    offers
}

let offers = vec![(120, 4), (80, 9), (110, 7), (150, 4), (95, 6)];
assert_eq!(front(offers), [(80, 9), (95, 6), (120, 4)]);
assert_eq!(front(vec![(5, 5), (5, 5)]), [(5, 5)]); // isti se svede na jedan
assert_eq!(front(vec![]), []);
```

U rezultatu cena raste, a trajanje opada. To je osobina svakog fronta sa dve mere: kad bi oba broja rasla, drugi par bi bio nadmašen.

## Zašto se odbačeni ne vraćaju

Sam po sebi front je samo filter. Za [dinamičko programiranje](pojam:dinamicko-programiranje) je potrebno više: da nadmašena mogućnost ostane lošija **i posle svakog nastavka**. To treba proveriti za svaki zadatak posebno.

U zadatku [174](problem:0174#parovi) dolazak u polje ima zbir i najnižu tačku. Ako je A bar toliko dobar kao B u oba, isti nastavak dodaje obojici isto. Zbir A ostaje bar toliki, pa ni njegova nova najniža tačka nije niža. Odbacivanje je zato bezbedno. Da, recimo, neko polje daje nagradu samo onima sa malim zbirom, dokaz bi pao, a sa njim i postupak.

## Koliko front može da naraste

Sa dve mere front ima najviše onoliko članova koliko ima različitih vrednosti bilo koje od njih, jer se nijedna ne ponavlja. Koliko će ih zaista biti, zavisi od podataka:

- **Mere idu zajedno** (što je više jednog, više je i drugog, a oba su dobra): front je kratak, često samo jedan član.
- **Mere su suprotstavljene** (jeftino je sporo, brzo je skupo): front može da sadrži skoro sve.

U zadatku 174 je na slučajnim mrežama 200 × 200 polje u proseku imalo jedva više od jednog para. Na mreži napravljenoj tako da se mere sukobe bilo ih je do 100, i isto rešenje je postalo višestruko sporije. Brzinu postupka sa frontom zato vredi meriti na ulazu koji mu ne odgovara.

## Front kad pohlepni izbor ostane nerešen

U zadatku [Create Maximum Number](problem:0321#front) se u svakom koraku uzima najveća moguća cifra. Kad ista stoji u oba niza, ne zna se koju je bolje potrošiti. Mere su tada dve: koliko je potrošeno od prvog, a koliko od drugog niza. Front čuva sve nerešene mogućnosti, a sledeća veća cifra ih razreši. Dok je pohlepni izbor jednoznačan, front ima jedan par, i ne košta skoro ništa.

## Kako ga izbeći

Front je opšti lek, ali skup. Pre njega vredi pitati dve stvari:

- **Da li se jedna mera gubi kad se pitanje okrene?** U zadatku 174 se računa [od cilja ka početku](pojam:dp-unazad), i ostaje jedan broj po polju.
- **Može li jedna mera da se zada?** „Koliko najmanje“ postaje „da li je ovoliko dovoljno“, i onda se traži [binarnom pretragom](pojam:binarna-pretraga). Vidi [polovljenje](problem:0174#polovljenje).

Ako se odnos mera zna unapred („sat vredi 10 evra“), front ne treba uopšte: saberi ih u jedan broj i uzmi najmanji.

## Zamke

- **Ne vraća jedan odgovor.** Front kaže šta ima smisla razmatrati, a izbor i dalje mora neko da napravi.
- **Jednaki parovi.** Ako je uslov „nije lošiji“ umesto „strogo bolji“, duplikati ostaju i spisak raste bez potrebe.
- **Redosled kod iste prve mere.** Ako kod iste cene sporiji stoji ispred, oba ostanu. Sortiranje celog para to rešava.
- **Tri i više mera.** Jedan prolaz više nije dovoljan, jer „najbolji do sada“ nije jedan broj. Tada se poredi svaki sa svakim, ili se koristi posebna struktura, a front ume da sadrži veliki deo ulaza.

## Složenost

Za dve mere O(n log n) zbog sortiranja, a sam prolaz je O(n). U tabeli se ta cena plaća u svakom polju, pa vreme zavisi od dužine fronta.
