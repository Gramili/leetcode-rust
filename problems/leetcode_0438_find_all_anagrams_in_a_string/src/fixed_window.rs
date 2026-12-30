//! Prozor stalne širine: jedno slovo izađe, jedno uđe, a pamti se koliko
//! slova još nema traženi broj.

pub fn find_anagrams(s: String, p: String) -> Vec<i32> {
    let (text, width) = (s.as_bytes(), p.len());
    // bez ovoga bi isecanje prvog prozora prekinulo program
    if width > text.len() {
        return Vec::new();
    }
    // koliko primeraka slova fali prozoru; ispod nule je višak
    let mut lack = [0_i32; 26];
    for (needed, first) in p.bytes().zip(text) {
        lack[usize::from(needed - b'a')] += 1;
        lack[usize::from(first - b'a')] -= 1;
    }
    // koliko slova nije tačno na nuli; anagram je kad ih nema
    let mut wrong = lack.iter().filter(|&&count| count != 0).count();
    let mut found = Vec::new();
    if wrong == 0 {
        found.push(0);
    }
    // par: slovo koje izlazi i ono koje ulazi, udaljeni za širinu
    for (start, (left, right)) in (1..).zip(text.iter().zip(&text[width..])) {
        let slot = &mut lack[usize::from(left - b'a')];
        // bilo je na nuli, pa se pokvari, ili tek sada stigne na nulu
        wrong += usize::from(*slot == 0);
        *slot += 1;
        wrong -= usize::from(*slot == 0);

        let slot = &mut lack[usize::from(right - b'a')];
        wrong += usize::from(*slot == 0);
        *slot -= 1;
        wrong -= usize::from(*slot == 0);

        if wrong == 0 {
            found.push(start);
        }
    }
    found
}
