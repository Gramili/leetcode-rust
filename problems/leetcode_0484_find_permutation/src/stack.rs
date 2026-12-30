//! Stek: brojevi čekaju dok traju slova D, a na I izlaze obrnutim redom.

pub fn find_permutation(s: String) -> Vec<i32> {
    let mut answer = Vec::with_capacity(s.len() + 1);
    let mut waiting = Vec::new();
    // Posle poslednjeg slova nema pada, pa se dodaje jedno I na kraj.
    for (number, sign) in (1..).zip(s.bytes().chain([b'I'])) {
        waiting.push(number);
        if sign == b'I' {
            // Iza ovog broja je rast: svi koji čekaju smeju napolje.
            // Poslednji stavljen izlazi prvi, i zato redom opadaju.
            while let Some(top) = waiting.pop() {
                answer.push(top);
            }
        }
    }
    answer
}
