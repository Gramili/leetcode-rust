/// Terminal iz tuđe biblioteke: računa u parama, odgovara brojem.
/// Taj kod ne smemo da menjamo.
pub struct Terminal {
    balance: i64,
}

impl Terminal {
    pub fn new(balance_para: i64) -> Terminal {
        Terminal {
            balance: balance_para,
        }
    }

    /// 0 je „naplaćeno“, 13 „loš iznos“, 51 „nema dovoljno“.
    pub fn charge_para(&mut self, para: i64) -> i32 {
        if para <= 0 {
            return 13;
        }
        if para > self.balance {
            return 51;
        }
        self.balance -= para;
        0
    }

    pub fn balance(&self) -> i64 {
        self.balance
    }
}

/// Kasa: prvo mesto koje je koristilo terminal, uredno prevodi.
pub fn till(terminal: &mut Terminal, dinars: u32) -> bool {
    let para = i64::from(dinars) * 100;
    terminal.charge_para(para) == 0
}

/// Sajt: isti prevod, prepisan i malo drugačije napisan.
pub fn website(terminal: &mut Terminal, dinars: u32) -> bool {
    let code = terminal.charge_para(i64::from(dinars) * 100);
    code == 0
}

/// Pretplata, dodata kasnije: dinari su prošli kao pare.
pub fn subscription(terminal: &mut Terminal, dinars: u32) -> bool {
    terminal.charge_para(i64::from(dinars)) == 0
}

/// Svako mesto u programu zna za terminal i zove ga na svoj način.
pub fn sell(terminal: &mut Terminal, place: &str, dinars: u32) -> bool {
    match place {
        "kasa" => till(terminal, dinars),
        "sajt" => website(terminal, dinars),
        "pretplata" => subscription(terminal, dinars),
        _ => false,
    }
}
