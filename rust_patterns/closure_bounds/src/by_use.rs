/// Zove `job` dok ne uspe, najviše `limit` puta. Ako nijednom ne uspe,
/// rezultat daje `spare`.
pub fn retry<T>(
    limit: usize,
    // Zove se u petlji, uvek jedan poziv za drugim.
    mut job: impl FnMut() -> Option<T>,
    // Zove se najviše jednom, na kraju.
    spare: impl FnOnce() -> T,
) -> T {
    for _ in 0..limit {
        if let Some(value) = job() {
            return value;
        }
    }
    spare()
}

/// Pošalje račun; `answers` kaže šta server odgovara u kom pokušaju.
pub fn run(limit: usize, answers: &[bool], note: String) -> String {
    let mut tries = 0;
    retry(
        limit,
        || {
            // Posao broji pokušaje, dakle menja promenljivu iz `run`.
            tries += 1;
            let ok = answers.get(tries - 1) == Some(&true);
            ok.then(|| format!("primljeno iz {tries}. pokušaja"))
        },
        // Beleška se ne kopira, nego predaje.
        || note,
    )
}
