//! Pretraga u dubinu sa pamćenjem neuspeha i dokazanom donjom granicom.
//! Granicu daje intervalni DP: koliko kuglica nedostaje i kad bi se
//! nestajanje moglo odlagati. Tabla staje u jedan u64, 3 bita po kuglici.

use std::collections::HashSet;

/// Najmanje kuglica iz ruke kojima se tabla isprazni, ili -1.
pub fn find_min_step(board: String, hand: String) -> i32 {
    /// Najviše kuglica u redu: 16 sa table i 5 iz ruke, dakle 63 bita.
    const MOST: usize = 21;

    /// Više nego što ruka ikad ima: grupa ne može da se dopuni.
    const NEVER: u32 = 99;

    /// Boja kao broj od 1 do 5. Nula znači da kuglice nema.
    fn color(ball: u8) -> u32 {
        match ball {
            b'R' => 1,
            b'Y' => 2,
            b'B' => 3,
            b'G' => 4,
            _ => 5,
        }
    }

    /// Ubaci kuglicu na bit `at`, pa ukloni sve što zbog toga nestaje.
    fn shoot(row: u64, mut at: u32, ball: u32) -> u64 {
        let below = |bit: u32| (1_u64 << bit) - 1;
        let raised = (row >> at) << (at + 3); // mesto za novu kuglicu
        let mut row = raised | u64::from(ball) << at | row & below(at);
        loop {
            let color = row >> at & 7;
            let (mut from, mut to) = (at, at + 3);
            while from > 0 && row >> (from - 3) & 7 == color {
                from -= 3;
            }
            while row >> to & 7 == color {
                to += 3;
            }
            if to - from < 9 {
                return row; // manje od tri iste: lanac se završava
            }
            row = (row >> to) << from | row & below(from);
            if from == 0 {
                return row; // na ivici nema šta da se spoji
            }
            at = from - 3;
        }
    }

    /// Koliko kuglica nedostaje i kad bi grupe smele da čekaju. Pravo
    /// igranje nikad ne prođe sa manje.
    fn missing(mut row: u64, hand: u32) -> u32 {
        // deonice: boja i koliko istih stoji zajedno (jedna ili dve)
        let mut runs = [(0, 0); MOST];
        let mut n = 0;
        while row != 0 {
            let ball = row & 7;
            if n > 0 && runs[n - 1].0 == ball {
                runs[n - 1].1 += 1;
            } else {
                runs[n] = (ball, 1);
                n += 1;
            }
            row >>= 3;
        }
        // cost[l][r][k]: deonice l..r, a uz deonicu l je već k istih
        let mut cost = [[[0; 3]; MOST + 1]; MOST + 1];
        for l in (0..n).rev() {
            let (ball, size) = runs[l];
            let have = hand >> (3 * ball) & 7;
            for r in l + 1..=n {
                for k in 0..3 {
                    let group = (k + size).min(3);
                    // grupa se zatvara: dopuni je do tri, ako ima čime
                    let short = 3 - group as u32;
                    let mut best = if short <= have {
                        short + cost[l + 1][r][0]
                    } else {
                        NEVER
                    };
                    // ili čeka sledeću istu, a između se prvo očisti
                    for m in l + 2..r {
                        if runs[m].0 == ball {
                            let between = cost[l + 1][m][0];
                            best = best.min(between + cost[m][r][group.min(2)]);
                        }
                    }
                    cost[l][r][k] = best;
                }
            }
        }
        cost[0][n][0]
    }

    /// Stanja (tabla, ruka) iz kojih se u ovom krugu ne stiže do cilja.
    type Failed = HashSet<(u64, u32)>;

    /// Može li `row` da se isprazni sa najviše `left` kuglica iz `hand`.
    fn clears(row: u64, hand: u32, left: u32, failed: &mut Failed) -> bool {
        if row == 0 {
            return true;
        }
        if left == 0 || failed.contains(&(row, hand)) {
            return false;
        }
        if missing(row, hand) <= left {
            let mut at = 0;
            loop {
                // poslednje mesto je iza table, gde su svi bitovi nula
                let here = (row >> at & 7) as u32;
                let before = if at == 0 {
                    0
                } else {
                    (row >> (at - 3) & 7) as u32
                };
                for ball in 1..=5 {
                    // uz istu boju je svejedno gde: samo početak deonice
                    if hand >> (3 * ball) & 7 == 0 || ball == before {
                        continue;
                    }
                    let rest = hand - (1 << (3 * ball));
                    let after = shoot(row, at, ball);
                    if clears(after, rest, left - 1, failed) {
                        return true;
                    }
                }
                if here == 0 {
                    break;
                }
                at += 3;
            }
        }
        failed.insert((row, hand));
        false
    }

    let row = board
        .bytes()
        .fold(0, |row, b| row << 3 | u64::from(color(b)));
    let most = hand.len() as u32;
    let hand = hand.bytes().fold(0, |hand, b| hand + (1 << (3 * color(b))));
    // Prvo jednom kuglicom, pa sa dve...: prvi uspeh je najmanji broj.
    let mut failed = Failed::new();
    for used in missing(row, hand).max(1)..=most {
        failed.clear(); // neuspeh važi samo za isti broj kuglica
        if clears(row, hand, used, &mut failed) {
            return used as i32;
        }
    }
    -1
}
