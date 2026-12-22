/// Zapis kakav šalje služba za naplatu. Oblik smišljaju oni.
pub struct Raw {
    pub st: u8,
    pub amt: u64,
    pub cur: String,
}

/// Iznos za kupca.
pub fn text(p: &Raw) -> String {
    // „Iznos je u stotim delovima.“ Za evro jeste.
    format!("{}.{:02} {}", p.amt / 100, p.amt % 100, p.cur)
}

/// Da li roba kreće. Pisano kad su postojale samo šifre 1 i 2.
pub fn ships(p: &Raw) -> bool {
    p.st != 2
}

/// Da li ulazi u prihod. Pisao neko drugi, sa druge strane.
pub fn counts(p: &Raw) -> bool {
    p.st == 1
}

pub fn describe(p: &Raw) -> String {
    let goods = if ships(p) {
        "šalje se"
    } else {
        "ne šalje se"
    };
    format!("{}, {goods}", text(p))
}
