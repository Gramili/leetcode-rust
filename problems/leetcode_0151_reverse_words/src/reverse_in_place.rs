//! Obrni ceo tekst, pa svaku reč vrati nazad, i usput sabij razmake.
//! Sve se radi u bajtovima samog ulaza. Vreme O(n), dodatna memorija O(1).

pub fn reverse_words(s: String) -> String {
    let mut bytes = s.into_bytes();
    // Reči su sada obrnutim redom, ali je i svaka napisana naopako.
    bytes.reverse();
    let n = bytes.len();
    // Čita se sa `read`, a piše na `write`; pisanje nikad ne prestigne
    // čitanje, pa se ne prepiše ništa što još nije pročitano.
    let (mut read, mut write) = (0, 0);
    while read < n {
        if bytes[read] == b' ' {
            read += 1;
            continue;
        }
        // Tačno jedan razmak ispred svake reči osim prve.
        if write > 0 {
            bytes[write] = b' ';
            write += 1;
        }
        let start = write;
        // Reč se prepiše ulevo, preko viška razmaka.
        while read < n && bytes[read] != b' ' {
            bytes[write] = bytes[read];
            write += 1;
            read += 1;
        }
        // Slova ove reči se vraćaju u pravi redosled.
        bytes[start..write].reverse();
    }
    // Iza poslednje reči je ostalo smeće; odseca se.
    bytes.truncate(write);
    // Obrnuta su samo cela slova reči, pa je UTF-8 i dalje ispravan.
    String::from_utf8(bytes).expect("reči su obrnute dvaput")
}
