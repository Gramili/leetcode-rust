//! Čitaj treću reč slovo po slovo, a sva moguća stanja drži kao bitove.
//! Vreme O(m · n / 64), memorija O(1).

pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {
    if s1.len() + s2.len() != s3.len() {
        return false;
    }
    let letter = |byte: u8| usize::from(byte - b'a');

    // Za svako slovo: bit i je 1 ako to slovo stoji na mestu i prve reči.
    let mut first = [0_u128; 26];
    for (i, byte) in s1.bytes().enumerate() {
        first[letter(byte)] |= 1 << i;
    }
    // Isto za drugu reč, ali čitanu od kraja. Zašto: vidi `allowed`.
    let mut second = [0_u128; 26];
    for (j, byte) in s2.bytes().rev().enumerate() {
        second[letter(byte)] |= 1 << j;
    }

    // Bit i je 1 ako je dosad pročitano moglo da potroši baš i slova
    // prve reči. Na početku je potrošeno nula. Do 100 slova staje u u128.
    let mut used = 1_u128;

    for (read, byte) in s3.bytes().enumerate() {
        let byte = letter(byte);
        // Slovo iz prve reči: potrošeno je jedno više, pa se bit pomera.
        let from_first = (used & first[byte]) << 1;

        // Slovo iz druge reči: i ostaje isto, a na redu je mesto
        // read - i. Kad i raste, to mesto opada, pa je druga reč okrenuta
        // i samo se pomeri da joj se mesta poklope sa bitovima i.
        let allowed = if read < s2.len() {
            second[byte] >> (s2.len() - 1 - read)
        } else {
            second[byte] << (read + 1 - s2.len())
        };

        used = from_first | (used & allowed);
        // Nijedno stanje nije preživelo, pa ostatak ne može da pomogne.
        if used == 0 {
            return false;
        }
    }

    // Sve je pročitano, i bar jedno stanje je ostalo.
    true
}
