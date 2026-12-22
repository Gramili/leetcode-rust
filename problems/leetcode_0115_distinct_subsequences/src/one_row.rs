//! Jedan red tabele, koji se za svako slovo popunjava otpozadi.
//! Vreme O(m · n), memorija O(m).

pub fn num_distinct(s: String, t: String) -> i32 {
    let wanted = t.as_bytes();

    // ways[j]: na koliko načina se prvih j slova tražene reči dobija iz
    // dosad pročitanog dela duže reči. Prazna reč uvek na jedan način:
    // sve se obriše.
    let mut ways = vec![0_u32; wanted.len() + 1];
    ways[0] = 1;

    for letter in s.bytes() {
        // Otpozadi: ways[j] mora da bude još uvek od pre ovog slova.
        // Sleva nadesno bi isto slovo poslužilo dvaput.
        for j in (0..wanted.len()).rev() {
            if wanted[j] == letter {
                // Ovo slovo produžava svaki način za prvih j slova.
                // Međurezultat sme da se premota, a odgovor staje.
                ways[j + 1] = ways[j + 1].wrapping_add(ways[j]);
            }
        }
    }

    ways[wanted.len()] as i32
}
