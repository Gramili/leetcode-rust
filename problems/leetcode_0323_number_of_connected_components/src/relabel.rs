//! Oznake: uz svaki čvor piše broj njegove grupe, a pri spajanju se jedna
//! oznaka svuda zameni drugom.
//! Vreme O(n²); memorija O(n).

pub fn count_components(n: i32, edges: Vec<Vec<i32>>) -> i32 {
    // Bez veza je svaki čvor grupa za sebe, sa svojim brojem.
    let mut label: Vec<i32> = (0..n).collect();
    let mut groups = n;
    for edge in &edges {
        let keep = label[edge[0] as usize];
        let gone = label[edge[1] as usize];
        if keep == gone {
            // Krajevi su već zajedno, pa veza ništa ne spaja.
            continue;
        }
        // Ne zna se ko sve nosi staru oznaku, pa se pregledaju svi.
        for mark in &mut label {
            if *mark == gone {
                *mark = keep;
            }
        }
        groups -= 1;
    }
    groups
}
