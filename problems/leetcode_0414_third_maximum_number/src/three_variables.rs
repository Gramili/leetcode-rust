//! Tri promenljive: najveći, drugi i treći različit broj do sada.

/// Vreme O(n), dodatna memorija O(1).
pub fn third_max(nums: Vec<i32>) -> i32 {
    // Prazno mesto. Ulaz je i32, pa ovako mali broj ne može da sadrži.
    // Sa i32::MIN bi se prazno mesto pomešalo sa pravim brojem.
    const EMPTY: i64 = i64::MIN;

    let (mut first, mut second, mut third) = (EMPTY, EMPTY, EMPTY);
    for x in nums {
        let x = i64::from(x);
        // najčešći slučaj: broj nije ni blizu vrha, jedno pitanje je dosta
        if x <= third {
            continue;
        }
        if x > first {
            (first, second, third) = (x, first, second);
        } else if x > second && x < first {
            (second, third) = (x, second);
        } else if x < second {
            third = x;
        }
        // ostalo je jednako prvom ili drugom, pa se ne upisuje
    }
    // niz nije prazan, pa je prvo mesto sigurno popunjeno brojem iz ulaza
    let answer = if third == EMPTY { first } else { third };
    answer as i32
}
