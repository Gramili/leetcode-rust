//! Zbir dve površine manje presek. Presek je pravougaonik čija je svaka
//! strana presek dva intervala. Vreme O(1), memorija O(1).

pub fn compute_area(
    ax1: i32,
    ay1: i32,
    ax2: i32,
    ay2: i32,
    bx1: i32,
    by1: i32,
    bx2: i32,
    by2: i32,
) -> i32 {
    let area_a = (ax2 - ax1) * (ay2 - ay1);
    let area_b = (bx2 - bx1) * (by2 - by1);

    // Zajednički deo počinje na kasnijem početku, a završava se na ranijem
    // kraju. Osa x i osa y nemaju veze jedna sa drugom.
    let width = ax2.min(bx2) - ax1.max(bx1);
    let height = ay2.min(by2) - ay1.max(by1);

    // Negativna razlika je praznina između intervala, dakle presek je 0.
    // Svaka se seče posebno, pre množenja: minus puta minus bi dalo plus.
    let shared = width.max(0) * height.max(0);

    area_a + area_b - shared
}
