/// Šta as uradi kad je ciljni tip uži, isti ili širi.
pub fn run(n: i32) -> String {
    let wide = n * 150;
    // Uži tip: ostaje samo najniži bajt.
    let low = wide as u8;
    // Ista širina: isti bajt, drugo značenje.
    let sign = low as i8;
    // Širi tip: dodati bajtovi zavise od polaznog tipa.
    let zeros = low as i32;
    let ones = sign as i32;
    let fits = u8::try_from(wide).is_ok();
    format!("{low} {zeros} {ones} {fits}")
}
