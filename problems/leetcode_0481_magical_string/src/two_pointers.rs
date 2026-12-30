//! Čitanje i pisanje po istom nizu: pročitana cifra kaže koliko se piše.

/// Jedan prolaz; jedinice se broje dok se grupe upisuju.
pub fn magical_string(n: i32) -> i32 {
    let n = n as usize;
    if n <= 3 {
        // „1“, „12“ i „122“ imaju po jednu jedinicu
        return 1;
    }
    // mesto više, jer poslednja grupa sme da pređe granicu za jedan
    let mut text = vec![0_u8; n + 1];
    text[..3].copy_from_slice(&[1, 2, 2]);
    let (mut read, mut write) = (2, 3);
    let mut digit = 1;
    let mut ones = 1;
    while write < n {
        let length = usize::from(text[read]);
        // uvek se upišu dve; ako je grupa od jedne, drugu će prepisati
        // sledeća grupa, a dotle je niko ne čita
        text[write] = digit;
        text[write + 1] = digit;
        // digit & 1 je 1 za jedinicu, a 0 za dvojku
        ones += length * usize::from(digit & 1);
        read += 1;
        write += length;
        digit = 3 - digit;
    }
    // poslednja grupa je prešla granicu; ako je od jedinica, jedna je višak
    if write > n && digit == 2 {
        ones -= 1;
    }
    ones as i32
}
