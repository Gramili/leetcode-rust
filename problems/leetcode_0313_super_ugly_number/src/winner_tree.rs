//! Drvo pobednika: najmanji kandidat je u korenu, a menja se jedan put.

/// Listovi su kandidati, po jedan za svaki činilac; čvor čuva manjeg.
pub fn nth_super_ugly_number(n: i32, primes: Vec<i32>) -> i32 {
    // kandidat u gornja 32 bita, redni broj činioca u donja: jedan broj
    // se poredi odjednom, a uz najmanjeg se odmah zna i čiji je
    let pack = |value: i32, k: usize| ((value as u64) << 32) | k as u64;

    let n = n as usize;
    let mut ugly = Vec::with_capacity(n);
    ugly.push(1);
    let mut at = vec![0; primes.len()];
    // deca čvora i su 2i i 2i + 1, a listovi su u drugoj polovini
    let leaves = primes.len();
    let mut tree = vec![0; 2 * leaves];
    for (k, &p) in primes.iter().enumerate() {
        tree[leaves + k] = pack(p, k);
    }
    for i in (1..leaves).rev() {
        tree[i] = tree[2 * i].min(tree[2 * i + 1]);
    }

    while ugly.len() < n {
        let candidate = (tree[1] >> 32) as i32;
        let k = tree[1] as u32 as usize;
        // isti broj od drugog činioca stiže odmah zatim, i preskače se
        if candidate != ugly[ugly.len() - 1] {
            ugly.push(candidate);
        }
        at[k] += 1;
        // proizvod sme da ne stane: tada nikad nije najmanji
        let mut winner = pack(primes[k].saturating_mul(ugly[at[k]]), k);
        let mut i = leaves + k;
        tree[i] = winner;
        // naviše do korena; i ^ 1 je drugo dete istog roditelja
        while i > 1 {
            winner = winner.min(tree[i ^ 1]);
            i /= 2;
            tree[i] = winner;
        }
    }
    ugly[n - 1]
}
