//! Svi redosledi: probaj svaki balon kao prvi, pa isto za ono što ostane.

/// Posle svakog pucanja susedi se spoje, i zadatak je isti, samo kraći.
pub fn max_coins(nums: Vec<i32>) -> i32 {
    fn best(balloons: &mut Vec<i32>) -> i32 {
        let mut most = 0;
        for i in 0..balloons.len() {
            // pre prvog i iza poslednjeg se računa kao da stoji 1
            let before = if i == 0 { 1 } else { balloons[i - 1] };
            let after = balloons.get(i + 1).copied().unwrap_or(1);
            let x = balloons.remove(i);
            most = most.max(before * x * after + best(balloons));
            // vrati ga na mesto, da bi sledeći probao iz istog stanja
            balloons.insert(i, x);
        }
        most
    }

    let mut balloons = nums;
    best(&mut balloons)
}
