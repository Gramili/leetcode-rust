//! Uređene grejalice: za svaku kuću binarna pretraga i dva suseda.

/// Uređuju se samo grejalice; kuće se čitaju redom kojim su date.
pub fn find_radius(houses: Vec<i32>, mut heaters: Vec<i32>) -> i32 {
    heaters.sort_unstable();
    let nearest = |&house: &i32| {
        // koliko je grejalica strogo levo od kuće
        let left = heaters.partition_point(|&heater| heater < house);
        // prva koja nije levo; kad je nema, desna strana ne pobeđuje
        let after = match heaters.get(left) {
            Some(heater) => heater - house,
            None => i32::MAX,
        };
        // poslednja levo; ako takvih nema, leva strana ne pobeđuje
        let before = match left {
            0 => i32::MAX,
            _ => house - heaters[left - 1],
        };
        after.min(before)
    };
    houses.iter().map(nearest).max().unwrap_or(0)
}
