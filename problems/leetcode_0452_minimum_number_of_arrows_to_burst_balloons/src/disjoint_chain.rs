//! Najviše balona koji se po paru ne dodiruju; toliko je i strela.
//! Vreme O(n²), memorija O(n).

pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {
    let mut spans: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();
    // Po kraju: ko može da stoji ispred balona i, ima manji indeks.
    spans.sort_unstable_by_key(|span| span.1);
    // chain[i]: najviše razdvojenih balona kad je poslednji baš i.
    let mut chain: Vec<i32> = Vec::with_capacity(spans.len());
    for (i, &(start, _)) in spans.iter().enumerate() {
        let mut before = 0;
        for j in 0..i {
            // Strogo manje: baloni koji se dodiruju nisu razdvojeni,
            // jer ih strela kroz zajedničku tačku pogađa oba.
            if spans[j].1 < start {
                before = before.max(chain[j]);
            }
        }
        chain.push(before + 1);
    }
    // Razdvojenima treba po jedna strela, a dokaz na stranici kaže da
    // je toliko i dovoljno za sve ostale.
    chain.into_iter().max().unwrap_or(0)
}
