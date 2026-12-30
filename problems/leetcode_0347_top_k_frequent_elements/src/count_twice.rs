//! Prebroj vrednosti u nizu brojača, pa prebroj i same brojače. Iz toga se
//! dobija granica: koliko puta broj mora da se javi da bi ušao u odgovor.

/// Vreme O(n + R), dodatna memorija O(n + R); R je raspon vrednosti.
pub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let k = k as usize;
    // Zadatak daje bar jedan broj, svaki od −10.000 do 10.000.
    let low = *nums.iter().min().unwrap();
    let high = *nums.iter().max().unwrap();

    // Mesto x − low broji koliko se puta javlja x.
    let mut count = vec![0_u32; (high - low) as usize + 1];
    // Svaki broj jednom, da se kasnije ne prelazi cela tabela.
    let mut different = Vec::new();
    for x in nums {
        let times = &mut count[(x - low) as usize];
        if *times == 0 {
            different.push(x);
        }
        *times += 1;
    }
    let times = |x: i32| count[(x - low) as usize] as usize;

    // Mesto c broji koliko se različitih brojeva javlja tačno c puta.
    let most = different.iter().map(|&x| times(x)).max().unwrap();
    let mut having = vec![0_usize; most + 1];
    for &x in &different {
        having[times(x)] += 1;
    }

    // Od najčešćih naniže, dok se ne skupi k brojeva.
    let (mut border, mut taken) = (most, having[most]);
    while taken < k {
        border -= 1;
        taken += having[border];
    }

    // Odgovor je jedinstven, pa ih tačno k ima bar toliko pojavljivanja.
    different.retain(|&x| times(x) >= border);
    different
}
