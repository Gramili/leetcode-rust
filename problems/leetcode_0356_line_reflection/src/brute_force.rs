//! Gruba sila: za svaku tačku se njen par traži prolaskom kroz sve tačke.

/// Osa je zadata krajnjim tačkama, a ostale samo potvrde ili obore.
pub fn is_reflected(points: Vec<Vec<i32>>) -> bool {
    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);
    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);
    // dvostruko mesto ose: ceo broj i kad je osa na pola kvadratića
    let sum = left + right;
    points.iter().all(|p| {
        // tačka na osi je sama svoj par, pa ne traži poseban slučaj
        let twin = sum - p[0];
        points.iter().any(|q| q[0] == twin && q[1] == p[1])
    })
}
