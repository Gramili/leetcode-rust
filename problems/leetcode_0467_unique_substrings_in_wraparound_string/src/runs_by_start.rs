//! Reč se podeli na deonice; pamti se najduža po početnom slovu, pa proširi.

/// Koliko različitih delova reči s ide azbukom, a posle z ponovo od a.
pub fn find_substring_in_wrapround_string(s: String) -> i32 {
    // longest[x]: najduži ispravan deo koji počinje slovom x
    let mut longest = [0; 26];
    let follows = |a: &u8, b: &u8| a + 1 == *b || (*a, *b) == (b'z', b'a');
    // deonica je najduži komad u kom svako slovo prati prethodno
    for run in s.as_bytes().chunk_by(follows) {
        let best = &mut longest[usize::from(run[0] - b'a')];
        *best = run.len().max(*best);
    }
    // Deo bez prvog slova počinje sledećim slovom, i kraći je za jedan.
    // Dva kruga: deonica sa kraja azbuke prelazi preko z na početak.
    let mut reach = 0_usize;
    for x in (0..26).chain(0..26) {
        reach = longest[x].max(reach.saturating_sub(1));
        longest[x] = reach;
    }
    longest.iter().sum::<usize>() as i32
}
