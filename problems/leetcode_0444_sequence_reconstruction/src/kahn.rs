//! Kanov algoritam: redosled je jedini ako je u svakom trenutku slobodan
//! tačno jedan broj. Vreme O(n + L); memorija O(n + L).

pub fn sequence_reconstruction(nums: Vec<i32>, sequences: Vec<Vec<i32>>) -> bool {
    let n = nums.len();
    // Strelica ide od svakog člana niza ka sledećem u istom nizu.
    let mut start = vec![0_u32; n + 2];
    let mut waiting = vec![0_u32; n + 1];
    let mut arrows = 0;
    for pair in sequences.iter().flat_map(|seq| seq.windows(2)) {
        start[pair[0] as usize] += 1;
        waiting[pair[1] as usize] += 1;
        arrows += 1;
    }
    // Svi naslednici su u jednom nizu: posle sabiranja je start[x] kraj
    // dela za broj x, a svaki upis ga pomeri za jedno mesto ka početku.
    let mut end = 0;
    for slot in &mut start {
        end += *slot;
        *slot = end;
    }
    let mut later = vec![0; arrows];
    for pair in sequences.iter().flat_map(|seq| seq.windows(2)) {
        let slot = &mut start[pair[0] as usize];
        *slot -= 1;
        later[*slot as usize] = pair[1];
    }

    // Brojevi koji više nikoga ne čekaju.
    let mut free: Vec<i32> = (1..=n as i32)
        .filter(|&x| waiting[x as usize] == 0)
        .collect();
    for &x in &nums {
        // Dva slobodna su dva moguća redosleda, a nijedan znači krug.
        if free != [x] {
            return false;
        }
        free.clear();
        let x = x as usize;
        for &y in &later[start[x] as usize..start[x + 1] as usize] {
            waiting[y as usize] -= 1;
            if waiting[y as usize] == 0 {
                free.push(y);
            }
        }
    }
    true
}
