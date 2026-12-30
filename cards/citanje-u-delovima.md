---
title: Čitanje u delovima iz izvora sa sopstvenim komadima
when: Izvor (socket, cev, fajl, stranice API-ja, paketi) daje podatke u komadima svoje veličine, a program traži tačno n bajtova, zapis po zapis ili red po red, bez gubljenja ostatka između čitanja.
signals: kvačice se pokvare na granici, slovo presečeno na pola, UTF-8 u komadima, incomplete utf-8, split multibyte character, čitanje u delovima, bafer, ostatak između čitanja, tačno n bajtova, paketi, stranica po stranica, stream, socket, cev, zapis sa dužinom ispred, red po red iz mreže, delimično čitanje, read4, buffered reading, read exact, partial read, chunked input, leftover bytes, framing, length-prefixed records, pagination to stream, BufReader, više tekstova u jednom, spajanje i razdvajanje spiska, razdvajač se javlja u tekstu, složen ključ, encode list of strings, delimiter collision, escaping, netstring, composite key
code: chunked_read
problems: 0157, 0158, 0271, 0393
---
**Prvo proveri**
- Da li je izvor već `std::io::Read` (fajl, `TcpStream`, `stdin`)? Tada ništa od ovoga ne treba praviti: `read_exact` za tačno n bajtova, `BufReader` sa `read_line` ili `lines` za redove.
- Staje li ceo izvor u memoriju? Tada `fs::read` ili `read_to_end`, pa rad nad isečkom; najbrže je i najprostije.
- Za asinhroni kod (tokio) važe isti oblici: `AsyncReadExt::read_exact`, `BufReader` (nije mereno ovde).

**Uzmi**
- izvor daje komade preko sopstvenog API-ja (stranice, paketi, `read4`): `ChunkReader`, koji ga pretvara u `Read`. Neiskorišćen deo komada čeka u strukturi do sledećeg poziva (zadatak 158).
- tačno n bajtova: `read_n`, preko `read_exact`.
- zapisi sa dužinom ispred: `read_framed`, koji razlikuje čist kraj izvora od zapisa prekinutog na pola.

**Drugačije ako**
- izvor daje sitne komade (nekoliko bajtova): trošak je po komadu, ne po bajtu. Traži veće komade ako izvor to dozvoljava; `BufReader` oko takvog izvora tu ne pomaže, jer i on čeka iste komade.
- treba red po red: `BufReader::lines` (ili `read_line` u isti `String`, da se ne zauzima memorija za svaki red).
- cela poruka je već u memoriji i mora da bude tekst (više tekstova u jednom polju, složen ključ za keš): `serde_json` ako sme, inače dužina u ciframa ispred svakog, `4#abcd`, pa `split_at` (zadatak 271). Običan razdvajač bez zaštite ne valja: `"a|b" + "|" + "c"` i `"a" + "|" + "b|c"` su isti ključ.
- iz komada treba **tekst**: slovo kao `č` ima dva bajta, a emodži četiri, pa granica komada ume da ga preseče. Nikad ne pretvaraj komad po komad sa `from_utf8_lossy`, jer oba dela slova postanu `�`. Zovi `std::str::from_utf8` nad ostatkom i novim komadom zajedno. Kod greške je tekst do `valid_up_to()` ispravan. Ako je `error_len()` tada `None`, ostatak je samo prekinuto slovo: sačuvaj ta najviše tri bajta za sledeći komad. Ako je `Some`, bajtovi su stvarno neispravni. Na kraju izvora ostatak mora da bude prazan. Zašto je baš tako: zadatak 393 i stranica pojma UTF-8. Ako čitaš red po red (`BufReader::lines`), to nije potrebno.
- zapis menja čovek, ili se dužina ne zna dok tekst ne prođe: znak za izuzetak (`//` je crta, `/;` je kraj) umesto dužine; mora da pogleda svaki znak.
- izvor je ogroman, a treba samo deo: preskoči višak sa `io::copy` u `io::sink()` ili `seek`, umesto čitanja u bafer.

**Zamka:** jedan `read` sme da vrati manje nego što je traženo, i to nije kraj izvora; samo 0 je kraj. Ostatak komada u lokalnoj promenljivoj nestaje između dva poziva, pa mora da bude u strukturi. Kod zapisa sa dužinom ispred, dužina iz tuđeg izvora mora da se ograniči pre zauzimanja memorije. Ako `read_exact` prekine istek vremena, već pročitani bajtovi su izgubljeni; tada čitaj sa `read` u sopstveni bafer. `ChunkReader` ne prenosi grešku izvora: ako `next` može da ne uspe, neka vraća `Result`.
