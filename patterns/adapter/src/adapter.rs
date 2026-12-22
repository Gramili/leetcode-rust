/// Target: oblik koji odgovara našem programu. Dinari unutra, a ishod
/// je `Result`, koji ne može da se prečuje kao običan broj.
pub trait Payment {
    fn pay(&mut self, dinars: u32) -> Result<(), PayError>;
}

#[derive(Debug, PartialEq)]
pub enum PayError {
    NoFunds,
    /// Kod koji ne poznajemo čuva se, da može da se zapiše.
    Unknown(i32),
}

/// Adaptee: terminal iz tuđe biblioteke. Računa u parama i odgovara
/// brojem. Taj kod ne smemo da menjamo.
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

/// Adapter: drži terminal, a spolja izgleda kao `Payment`. Polje nije
/// `pub`, pa niko spolja ne može da ga zaobiđe.
pub struct TerminalAdapter {
    terminal: Terminal,
}

impl TerminalAdapter {
    pub fn new(terminal: Terminal) -> TerminalAdapter {
        TerminalAdapter { terminal }
    }

    /// Vraća terminal kad adapter više nije potreban.
    pub fn into_inner(self) -> Terminal {
        self.terminal
    }
}

impl Payment for TerminalAdapter {
    fn pay(&mut self, dinars: u32) -> Result<(), PayError> {
        // Prevod pitanja: dinari postaju pare, samo na ovom mestu.
        let para = i64::from(dinars) * 100;
        // Prevod odgovora: broj postaje ishod sa imenom.
        match self.terminal.charge_para(para) {
            0 => Ok(()),
            51 => Err(PayError::NoFunds),
            code => Err(PayError::Unknown(code)),
        }
    }
}

/// Client: kasa, sajt i pretplata idu istim putem i ne znaju za pare.
pub fn sell(payment: &mut dyn Payment, place: &str, dinars: u32) -> String {
    match payment.pay(dinars) {
        Ok(()) => format!("{place}: naplaćeno {dinars} din"),
        Err(PayError::NoFunds) => format!("{place}: nema sredstava"),
        Err(PayError::Unknown(code)) => format!("{place}: greška {code}"),
    }
}
