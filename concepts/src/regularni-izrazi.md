---
title: Regular expressions
serbian: Regularni izrazi
summary: Kratak zapis koji opisuje kako tekst izgleda; program po njemu traži, proverava ili izdvaja tekst.
related: konacni-automat, dzokeri-u-obrascu, kanonski-oblik, tekst, shell-skripte, cevovod, awk
---
## Čemu služi

Nekad se ne traži određen tekst, nego **oblik**: tri cifre pa crtica, red koji počinje sa `ERROR`, broj između navodnika. Ispravnih tekstova je previše da bi se nabrojali, ali se lako opišu.

Regularni izraz je takav opis, napisan kao običan tekst. Na primer, `[0-9]{3}-` znači „tri cifre, pa crtica“. Isti zapis razumeju `grep`, `sed`, `awk`, uređivači teksta i skoro svaki programski jezik, sa razlikama o kojima se govori niže.

## Osnovni delovi

| zapis | šta znači | odgovara | ne odgovara |
|---|---|---|---|
| `a` | baš taj znak | `a` | `b` |
| `.` | bilo koji jedan znak | `a`, `7`, `-` | prazan tekst |
| `[0-9]` | jedan znak iz skupa | `4` | `x` |
| `[^0-9]` | jedan znak koji nije u skupu | `x` | `4` |
| `x*` | x nula ili više puta | prazno, `xx` | |
| `x+` | x bar jednom | `x`, `xxx` | prazno |
| `x?` | x jednom ili nijednom | prazno, `x` | `xx` |
| `x{3}` | x tačno tri puta | `xxx` | `xx` |
| `(ab\|cd)` | jedno ili drugo | `ab`, `cd` | `ad` |
| `^` i `$` | početak i kraj reda | | |

Poslednji red je drugačiji od ostalih. `^` i `$` ne troše nijedan znak, nego kažu **gde** se mora biti. Zato se zovu sidra.

## „Sadrži“ i „jeste“

Ovo je najvažnija stvar na stranici. Alat za pretragu pita da li u redu **postoji** deo koji odgovara obrascu. Ostatak reda ga ne zanima.

```sh
printf '%s\n' 123 12345 x123 > brojevi.txt
grep -E '[0-9]{3}' brojevi.txt      # sva tri reda: svaki sadrži tri cifre
grep -E '^[0-9]{3}$' brojevi.txt    # samo 123: ceo red su tri cifre
grep -xE '[0-9]{3}' brojevi.txt     # isto, -x traži da se poklopi ceo red
```

Kad se obrazac koristi za **proveru** podatka, skoro uvek su potrebna oba sidra. Bez njih `{3}` ne znači „tačno tri“, nego „bar tri zaredom, negde“. To se korak po korak vidi u sceni [Valid Phone Numbers](problem:0193#zadatak).

U nekim bibliotekama postoji posebna funkcija za ceo tekst, a u nekima se sidra pišu ručno. Pre upotrebe pogledaj koje od ta dva radi ona koju zoveš.

## Kako radi

Obrazac može da se prevede u [konačni automat](pojam:konacni-automat): krugove stanja i strelice, gde je na strelici znak koji sme da dođe. Tekst se čita sleva nadesno, i svaki znak pomera u sledeće stanje.

```niz
123- | [^] -> cifra: (1) -> cifra: (2) -> cifra: (3) -> {-}
12x | [^] -> cifra: (1) -> cifra: (2) -> nema strelice: ~x
```

Ako za znak nema strelice, ta mogućnost je propala. Ako se stigne do kraja obrasca, tekst odgovara. Ceo put za telefonski broj, sa dve grane koje se sastaju, crta [scena sa automatom](problem:0193#grep).

Kad odavde mogu da vode dve strelice za isti znak, automat prati obe odjednom, kao skup stanja. Kako se to pravi ručno, za obrazac sa tačkom i zvezdicom, pokazuje [zadatak 10](problem:0010#automat).

## Složenost

Automat svaki znak teksta pročita jednom, pa je vreme srazmerno dužini teksta puta veličina obrasca. Tako rade `grep -E` i biblioteka `regex` za Rust.

Drugi programi (Perl, Python, JavaScript, Java, `grep -P`) isprobavaju jednu mogućnost, pa se [vraćaju unazad](pojam:vracanje-unazad) ako ne uspe. To dozvoljava dodatke kojih automat nema, ali ima lošu stranu: obrazac kao `^(a+)+$` nad tekstom `aaaa...ab` ima eksponencijalno mnogo načina da se podeli, i program ih sve proba. Ako obrazac ili tekst stižu spolja, to je i bezbednosni problem.

## Znak ili naredba

Znakovi `. * + ? ( ) [ ] { } | ^ $ \` imaju posebno značenje. Kad treba baš taj znak iz teksta, ispred ide obrnuta kosa crta, ili se stavi u skup: `\(` ili `[(]`.

Propust ovde ne daje grešku, nego pogrešan rezultat:

```sh
printf '%s\n' '(123) 4' '123 4' > t.txt
grep -E '^\([0-9]{3}\) 4$' t.txt    # (123) 4
grep -E '^([0-9]{3}) 4$' t.txt      # 123 4   zagrade su samo grupa
```

## Dva narečja

Stariji, osnovni zapis (BRE) i prošireni (ERE) razlikuju se baš u tome šta je znak, a šta naredba:

| | `grep`, `sed` (osnovni) | `grep -E`, `sed -E`, `awk` (prošireni) |
|---|---|---|
| grupa | `\( \)` | `( )` |
| prava zagrada | `(` | `\(` |
| ponavljanje | `\{3\}` | `{3}` |
| „ili“ | `\\|`, samo u GNU verziji | `\|` |

Najlakše je uvek pisati prošireni, sa `-E`. Treće narečje, iz Perla (PCRE), dodaje `\d` za cifru, `\b` za granicu reči i druge skraćenice. `grep -E` za `\d` ne zna.

## Zamke

- **Bez sidara** se proverava „sadrži“, a ne „jeste“.
- **`|` ima najslabije vezivanje.** `^a|b$` znači „počinje sa a, **ili** se završava sa b“. Ako sidra važe za oba, treba grupa: `^(a|b)$`.
- **Tačka je bilo koji znak.** `1.5` odgovara i tekstu `1x5`. Prava tačka je `\.`.
- **Zvezdica uzima što više može.** U `"a" i "b"` obrazac `".*"` uhvati sve od prvog do poslednjeg navodnika. Lek je `"[^"]*"`: navodnici, a između njih sve što nije navodnik.
- **`x*` odgovara i praznom tekstu**, pa `grep -E 'x*'` ispiše svaki red.
- **Navodnici u ljusci.** Obrazac uvek stavi u jednostruke navodnike. U dvostrukim bash sam tumači `$` i `\`.
- **`{3}` u starijem mawk-u.** Verzija 1.3.4 iz 2020. godine to čita kao običan tekst, pa obrazac ne nađe ništa. Bezbedno je ponoviti: `[0-9][0-9][0-9]`.
- **Kraj reda sa Windows-a.** Znak `\r` stoji ispred kraja reda, pa `$` ne dođe na red. Ukloni ga sa `tr -d '\r'`.

## Kada ne pomaže

- **Ugnježđene zagrade, HTML, JSON.** Automat ne ume da broji dubinu. Za to služi [stek](pojam:stek) ili gotov čitač tog formata.
- **Pravila o vrednosti.** „Broj od 1 do 255“ može da se zapiše, ali je nečitljivo. Obrascem izdvoj cifre, pa uporedi broj.
- **Datumi i adrese.** Obrazac kaže da `2023-02-30` ima ispravan oblik. Da li taj dan postoji, zna samo kalendar.
- **Jedan stalan tekst.** Za „da li sadrži reč“ dovoljna je obična [pretraga teksta](pojam:str-find), ili `grep -F`.

Za oblike u kojima je svaki deo tačno zadate dužine ima i drugi put: zameni svaku cifru nulom i uporedi ceo tekst. To je [kanonski oblik](pojam:kanonski-oblik), a primer je scena [Oblik reda](problem:0193#oblik).
