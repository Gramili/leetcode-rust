pub fn run(n: u64) -> u64 {
    let mut wait = Vec::new();
    let mut k = n;
    // Silazak: umesto okvira, na heap ide samo broj.
    while k > 0 {
        wait.push(k);
        k -= 1;
    }
    let mut total = 0;
    // Povratak: skida se unazad od reda dodavanja.
    while let Some(top) = wait.pop() {
        total += top;
    }
    total
}
