//! Cifra po cifra: braća imaju samo tri različite veličine grana, pa se
//! cifra dobija deljenjem, bez brojanja.

pub fn find_kth_number(n: i32, k: i32) -> i32 {
    let (n, mut left) = (n as u32, k as u32 - 1);
    // mesna vrednost prve cifre broja n
    let mut power = 10_u32.pow(n.ilog10());
    // puna grana sa toliko nivoa: 1 + 10 + 100 + ... = 11...1
    // na primer 1000 + 1000 / 9 = 1111
    let mut full = power + power / 9;
    let mut x = 0;
    // na prvom mestu nema nule
    let mut lowest = 1;

    // 1. dok put ide istim ciframa kao n
    loop {
        let same = n / power % 10;
        // manje cifre imaju pune grane, a veće su kraće za jedan nivo
        let before = (same - lowest) * full;
        if left < before {
            x = x * 10 + lowest + left / full;
            left %= full;
            break;
        }
        left -= before;
        x = x * 10 + same;
        // grana u kojoj je n: kraći nivoi su puni, a poslednji nije
        let own = full / 10 + n % power + 1;
        if left >= own {
            full /= 10;
            left -= own;
            x += 1 + left / full;
            left %= full;
            break;
        }
        if left == 0 {
            return x as i32;
        }
        // traženi nije sam x: jedan manje, i nivo niže
        left -= 1;
        full /= 10;
        power /= 10;
        lowest = 0;
    }
    // 2. put se odvojio od n, pa su sve grane u nastavku pune
    while left > 0 {
        left -= 1;
        full /= 10;
        x = x * 10 + left / full;
        left %= full;
    }
    x as i32
}
