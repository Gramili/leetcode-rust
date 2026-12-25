//! Vrednosti početaka: broj na bilo kom mestu dobija se jednim oduzimanjem.
//! Vreme O(n²), dodatna memorija O(n).

pub fn is_additive_number(num: String) -> bool {
    // 10^0 do 10^19: najveći stepen desetice koji staje u u64. Tabela se
    // računa pri prevođenju, a tamo `for` nije dozvoljen.
    const POWER: [u64; 20] = {
        let mut power = [1; 20];
        let mut k = 1;
        while k < power.len() {
            power[k] = power[k - 1] * 10;
            k += 1;
        }
        power
    };

    let n = num.len();
    // value[i] je broj od prvih i cifara, u 64 bita. Kod dužih početaka se
    // višak odbaci, ali je razlika tačna čim sam broj staje u 64 bita.
    let mut value = vec![0_u64; n + 1];
    for (i, digit) in num.bytes().enumerate() {
        let digit = u64::from(digit - b'0');
        value[i + 1] = value[i].wrapping_mul(10).wrapping_add(digit);
    }
    // Broj od mesta `from` do `to`: duži početak bez kraćeg.
    let part = |from: usize, to: usize| {
        let before = value[from].wrapping_mul(POWER[to - from]);
        value[to].wrapping_sub(before)
    };

    for i in 1..=n / 2 {
        let start = part(0, i);
        // Vodeća nula: 0 sme samo kao broj od jedne cifre.
        if i > 1 && start < POWER[i - 1] {
            break;
        }
        for j in 1..n - i {
            // Zbir nema manje cifara od dužeg sabirka, pa mora da stane.
            // Za n = 35 su zato oba broja do 17 cifara.
            let mut long = i.max(j);
            if i + j + long > n {
                break;
            }
            let mut at = i + j;
            let (mut first, mut second) = (start, part(i, at));
            if j > 1 && second < POWER[j - 1] {
                break;
            }
            while at < n {
                let sum = first + second;
                // Zbir ima cifara kao duži sabirak, ili jednu više.
                if sum >= POWER[long] {
                    long += 1;
                }
                if at + long > n || part(at, at + long) != sum {
                    break;
                }
                at += long;
                (first, second) = (second, sum);
            }
            if at == n {
                return true;
            }
        }
    }
    false
}
