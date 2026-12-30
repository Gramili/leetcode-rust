---
title: Vrednost izraza iz teksta (formula, kalkulator)
when: Korisnik ili podešavanje zadaje formulu kao tekst, sa brojevima, imenima polja, + − * / ^ i zagradama, a treba njena vrednost, jednom ili za svaki red podataka, bez izvršavanja tog teksta kao programa.
signals: izraz, izraz iz teksta, računanje izraza, formula iz teksta, formula koju upisuje korisnik, pravilo za cenu, popust po formuli, izračunata kolona, izračunato polje, kalkulator, vrednost formule, promenljive u formuli, eval, zamena za eval, bezbedan eval, parsiranje izraza, prioritet operatora, prednost operatora, unarni minus, stepenovanje, zagrade, mesto greške u formuli, obrnuta poljska notacija, expression evaluator, evaluate expression, arithmetic expression, formula from string, user-defined formula, calculated field, computed column, pricing rule, spreadsheet formula, calculator, safe eval, eval alternative, expression parser, operator precedence, shunting-yard, recursive descent, RPN, postfix, uslov u formuli, ako inače, ternarni operator, ternary, conditional expression
code: expression
problems: 0224, 0227, 0439
---
**Prvo proveri**
- **Nikad `eval`, `Function`, `exec` ni lepljenje u SQL** nad tekstom koji nije iz samog programa. Formula je tada program, i može da čita fajlove, tajne i bazu. Ni provera „samo cifre i operatori“ pre toga nije dobra zamena: teško ju je napisati bez rupe, a jezik i dalje odlučuje šta znače `**`, vodeća nula i deljenje.
- Treba li uopšte formula? Ako se bira između nekoliko pravila (procenat, fiksan iznos, prag), dovoljni su izbor i polja za brojeve. To korisnik ne može pogrešno da napiše.
- Ima li jezik gotovu biblioteku? Uzmi je čim trebaju funkcije (`min`, `round`, `if`), poređenja, tekst ili datumi: `evalexpr` ili `rhai` u Rustu, `simpleeval` u Pythonu, `mathjs` u JavaScriptu, `NCalc` u C# (nisu mereni ovde). Proveri da li se održava, da li unutra ipak zove `eval`, i da li pristup objektima može da se isključi.
- Koja je vrsta broja? `f64` za merenja i odnose, a za novac decimalni tip. `i64` samo ako je korisniku jasno da je 1 / 2 nula.

**Uzmi**
- ista formula za mnogo redova: `Formula::parse` jednom, pa `eval` za svaki red. Čitanje teksta je skuplji deo posla. `eval` vrednost imena traži preko funkcije koju daješ, i formula ne vidi ništa drugo.
- jednokratan račun, bez imena: `evaluate`. To su ista dva koraka zaredom.
- kad korisnik snima formulu: `Formula::parse`, pa svako ime iz `names()` uporedi sa dozvoljenim. Većina grešaka se tako javi odmah, a ne noću u obradi. Deljenje nulom i prevelik rezultat zavise od podataka, pa `eval` i dalje može da vrati grešku za pojedini red.
- poruka za korisnika: `pointing_at(tekst)` ispiše formulu i strelicu ispod mesta greške.
- za novac: napiši `Number` za decimalni tip koji projekat već ima, četiri kratke funkcije. Ostalo se ne menja.

**Drugačije ako**
- samo + − i zagrade, i tekst je sigurno ispravan (pravi ga program): dvadesetak redova iz zadatka 224, `signs`. Sa * i /, ali bez zagrada: `last_term` iz zadatka 227. Nijedan ne prijavljuje grešku, nego vrati pogrešan broj ili prekine program, pa nisu za tuđ unos.
- treba još pokoja operacija (`%`, poređenje): nov član u `Op`, jačina u `rank`, i račun u `apply`. Za pozive funkcija sa više argumenata i za `i` / `ili` sa preskakanjem desne strane je bolja biblioteka, ili stablo sa čvorom po operaciji.
- zapis sadrži samo **izbor po uslovu** (`uslov ? a : b`, jedno u drugom, bez računanja između) i sigurno je ispravan: ne treba ni stek ni stablo. Idi sleva; kad uslov ne važi, preskoči prvu granu brojanjem: `?` dodaje jedan, `:` oduzima, a kraj je prva dvotačka na kojoj zbir padne ispod nule. Prva dvotačka na koju se naiđe nije uvek prava. Za tuđ unos nije dovoljno, jer se greška u preskočenoj grani ne primeti. Kad uz uslove postoji i računanje, dodaj ih kao novo pravilo sa najslabijom prednošću, grupisano zdesna, a grana koja ne važi ne sme da se izračuna: u njoj može da bude deljenje nulom. Vidi zadatak 439.
- formula se prikazuje, uprošćava ili prevodi (na primer u SQL): treba stablo, jer se iz niza koraka to teško dobija. Oblik je u `patterns/interpreter`.
- formula zavisi od drugih formula, kao ćelije u tabeli: redosled računanja daje kartica `redosled-zavisnosti`, a imena iz `names()` su zavisnosti.
- obrada miliona redova nad istim kolonama: prvo probaj da račun uradi baza ili biblioteka za tabele. Ovaj oblik računa red po red.

**Zamka:** minus ima dva značenja. Iza vrednosti oduzima, a svuda drugde menja znak, pa `1 - -2`, `2 * -3` i `(-1 + 4)` moraju da rade. `-2 ^ 2` je ovde −4, kao u matematici i Pythonu, a u Excelu je 4; ako korisnici dolaze iz Excela, reci im to ili traži zagradu. Decimalni zarez (`3,5`) je greška sa mestom, a ne 35; zameni ga pre čitanja samo ako zarez u formulama nema drugo značenje. Deljenje celih brojeva odseca ka nuli, pa je −7 / 2 −3, a Pythonov `//` daje −4. Rekurzivan čitač napisan ručno mora da ima granicu dubine: nekoliko desetina hiljada zagrada u tuđem tekstu inače prekine ceo program, bez greške koja se može uhvatiti. Ovaj nije rekurzivan, ali dužinu tuđeg teksta ipak ograniči, jer memorija raste sa njom.
