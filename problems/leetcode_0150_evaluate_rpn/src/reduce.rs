//! Sažimanje u mestu: prvi operator i dva broja ispred njega se zamene
//! rezultatom, dok ne ostane jedan broj. Vreme O(n²), memorija O(n).

pub fn eval_rpn(tokens: Vec<String>) -> i32 {
    // Znak posle prevođenja: broj ili operator kao jedan bajt.
    enum Item {
        Num(i32),
        Op(u8),
    }

    let mut items: Vec<Item> = tokens
        .iter()
        .map(|token| match token.as_str() {
            "+" | "-" | "*" | "/" => Item::Op(token.as_bytes()[0]),
            number => Item::Num(number.parse().expect("ceo broj")),
        })
        .collect();

    // Levo od mesta at nema nijednog operatora: oni su već sažeti.
    let mut at = 0;
    while items.len() > 1 {
        let Item::Op(op) = items[at] else {
            at += 1;
            continue;
        };
        // Ispravan izraz uvek ima dva broja tik ispred prvog operatora.
        let &[Item::Num(left), Item::Num(right)] = &items[at - 2..at] else {
            unreachable!("ispred prvog operatora su brojevi");
        };
        let value = match op {
            b'+' => left + right,
            b'-' => left - right,
            b'*' => left * right,
            _ => left / right,
        };
        // Tri mesta postaju jedno. drain pomera ceo ostatak niza dva
        // mesta ulevo, i baš to je skupo.
        items[at - 2] = Item::Num(value);
        items.drain(at - 1..=at);
        at -= 1;
    }
    match items[0] {
        Item::Num(value) => value,
        Item::Op(_) => unreachable!("izraz se ne završava operatorom"),
    }
}
