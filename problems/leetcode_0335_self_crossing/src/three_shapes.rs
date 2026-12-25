//! Tri oblika: prvi presek je uvek sa deonicom tri, četiri ili pet ranije.

/// Za svaku deonicu tri provere, bez koordinata i bez pamćenja puta.
pub fn is_self_crossing(distance: Vec<i32>) -> bool {
    let d = distance;
    (3..d.len()).any(|i| {
        // seče deonicu tri ranije
        let fourth = d[i] >= d[i - 2] && d[i - 1] <= d[i - 3];
        // naleže na deonicu četiri ranije, sa suprotne strane
        let fifth = i >= 4 && d[i - 1] == d[i - 3] && d[i] + d[i - 4] >= d[i - 2];
        // seče deonicu pet ranije, koja viri iza prethodne uporedne
        let sixth = i >= 5
            && d[i - 2] >= d[i - 4]
            && d[i] + d[i - 4] >= d[i - 2]
            && d[i - 1] <= d[i - 3]
            && d[i - 1] + d[i - 5] >= d[i - 3];
        fourth || fifth || sixth
    })
}
