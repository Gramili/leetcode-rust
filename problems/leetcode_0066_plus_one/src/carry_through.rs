//! Pravo sabiranje: prenos prođe kroz sve cifre, a zbir ide u nov niz.
//! Vreme O(n), dodatna memorija O(n).

pub fn plus_one(digits: Vec<i32>) -> Vec<i32> {
    // Zbir može da ima jednu cifru više, pa se odmah traži i to mesto.
    let mut result = Vec::with_capacity(digits.len() + 1);

    // Jedinica koju dodajemo je isto što i prenos koji ulazi u poslednju
    // kolonu. Tako početak nije poseban slučaj.
    let mut carry = 1;

    // Sabira se zdesna nalevo, kao na papiru.
    for &digit in digits.iter().rev() {
        let sum = digit + carry;
        // Zbir je najviše 10: piše se poslednja cifra, a desetica prenosi.
        result.push(sum % 10);
        carry = sum / 10;
    }

    // Prenos je izašao iz najviše cifre: 99 + 1 = 100.
    if carry > 0 {
        result.push(carry);
    }

    // Cifre su upisane od jedinica naviše, a traže se obrnuto.
    result.reverse();
    result
}
