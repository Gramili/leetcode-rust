//! Jedna tabela sa znakom: ko koga čeka, u jednom prolazu.
//! Vreme O(n), dodatna memorija O(1), za brojeve od n cifara.

pub fn get_hint(secret: String, guess: String) -> String {
    // Iznad nule: cifre tajnog broja čekaju par. Ispod: cifre pokušaja.
    let mut waiting = [0_i32; 10];
    let (mut bulls, mut cows) = (0, 0);
    for (a, b) in secret.bytes().zip(guess.bytes()) {
        if a == b {
            bulls += 1;
            continue;
        }
        let hidden = &mut waiting[usize::from(a - b'0')];
        // Minus znači da je ovu cifru pokušaj već imao ranije.
        cows += u32::from(*hidden < 0);
        *hidden += 1;

        let tried = &mut waiting[usize::from(b - b'0')];
        // Plus znači da ju je tajni broj već imao ranije.
        cows += u32::from(*tried > 0);
        *tried -= 1;
    }
    format!("{bulls}A{cows}B")
}
