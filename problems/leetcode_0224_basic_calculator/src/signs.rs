//! Otvaranje zagrada: pamti se samo znak oko svake od njih, a svaki broj
//! ide pravo u konačan zbir. Vreme O(n), dodatna memorija O(d).

pub fn calculate(s: String) -> i32 {
    // Znak je `true` kad je minus. `outer` je ukupan znak oko zagrade u
    // kojoj se čita; oko celog izraza je plus.
    let (mut outer, mut minus) = (false, false);
    // Isti taj znak za sve zagrade oko nje, najbliža je na vrhu.
    let mut waiting: Vec<bool> = Vec::new();
    // i64, jer otvaranje menja redosled sabiranja: usput zbir može da
    // izađe iz i32 i kad konačna vrednost staje.
    let (mut total, mut number) = (0_i64, 0_i64);

    for byte in s.bytes() {
        match byte {
            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),
            b'+' | b'-' => {
                // Operator završava broj ispred sebe.
                total += if minus { -number } else { number };
                number = 0;
                // Plus zadržava znak oko zagrade, a minus ga obrće.
                minus = outer ^ (byte == b'-');
            }
            b'(' => {
                // Znak ispred zagrade važi za sve u njoj.
                waiting.push(outer);
                outer = minus;
            }
            b')' => outer = waiting.pop().expect("par zagrade"),
            _ => {} // razmak
        }
    }
    // Iza poslednjeg broja nema operatora koji bi ga dodao.
    (total + if minus { -number } else { number }) as i32
}
