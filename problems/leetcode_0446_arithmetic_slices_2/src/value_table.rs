//! Tabela po vrednostima: koliko podnizova čeka baš ovu vrednost, prema
//! poslednjem članu. Vreme O(n²); memorija O(n²).

pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {
    // Sve različite vrednosti, uređene. Dalje se radi sa njihovim mestima.
    let mut values = nums.clone();
    values.sort_unstable();
    values.dedup();
    let u = values.len();
    // waiting[b * u + a]: podnizovi od bar dva člana kojima je poslednji a,
    // a sledeći bi morao da bude b.
    let mut waiting = vec![0_u32; u * u];
    // seen[a]: koliko se puta vrednost a dosad pojavila
    let mut seen = vec![0_u32; u];
    let mut total = 0;
    for &x in &nums {
        let b = values.partition_point(|&v| v < x);
        // Svi koji su čekali x sada imaju bar tri člana.
        total += waiting[b * u..][..u].iter().sum::<u32>();

        // Prethodni i sledeći su jednako udaljeni od x: zbir im je 2x.
        let twice = 2 * i64::from(x);
        let (mut l, mut r) = (0, u - 1);
        while l < r {
            let sum = i64::from(values[l]) + i64::from(values[r]);
            if sum == twice {
                // l pa x čeka r, a r pa x čeka l
                waiting[r * u + b] += waiting[b * u + l] + seen[l];
                waiting[l * u + b] += waiting[b * u + r] + seen[r];
            }
            l += usize::from(sum <= twice);
            r -= usize::from(sum >= twice);
        }
        // Pokazivači se uvek sretnu na samom x: to je korak nula.
        waiting[b * u + b] = 2 * waiting[b * u + b] + seen[b];
        seen[b] += 1;
    }
    total as i32
}
