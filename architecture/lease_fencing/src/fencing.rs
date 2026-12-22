/// Redni broj zakupa. Veći broj znači kasnije dobijen zakup.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct Token(u64);

#[derive(Default)]
pub struct LockService {
    until: u32,
    /// Poslednji izdat broj. Nikad se ne smanjuje i ne ponavlja.
    last: u64,
}

impl LockService {
    pub fn acquire(&mut self, now: u32, ttl: u32) -> Option<Token> {
        if now < self.until {
            return None;
        }
        self.until = now + ttl;
        self.last += 1;
        Some(Token(self.last))
    }
}

/// Upis nosi stariji broj od nekog koji je skladište već videlo.
#[derive(Debug, PartialEq)]
pub struct Stale {
    pub sent: Token,
    pub newest: Token,
}

/// Raspored dostave: spisak paketa za sutra.
type Plan = Vec<u32>;

/// Skladište uz podatke pamti i najveći broj koji je videlo.
#[derive(Default)]
pub struct Store {
    pub plan: Plan,
    newest: Option<Token>,
}

impl Store {
    /// Poređenje i upis su jedna radnja: `&mut self` znači da između
    /// njih niko drugi ne piše. U bazi je to jedan uslovni upit.
    pub fn write(&mut self, by: Token, plan: Plan) -> Result<(), Stale> {
        self.enter(by)?;
        self.plan = plan;
        Ok(())
    }

    /// Najavi broj pre čitanja. Od tada stariji više ne mogu da pišu,
    /// i kad novi još ništa nije upisao.
    pub fn enter(&mut self, token: Token) -> Result<(), Stale> {
        if let Some(newest) = self.newest {
            // Jednak sme: isti zakup može da upiše više puta.
            if token < newest {
                return Err(Stale {
                    sent: token,
                    newest,
                });
            }
        }
        self.newest = Some(token);
        Ok(())
    }
}
