/// Svetlina teksta i podloge, od 0 (crno) do 100 (belo).
pub struct Look {
    pub text: u8,
    pub back: u8,
}

pub fn look(text: u8, back: u8) -> Look {
    Look { text, back }
}

/// AbstractProduct: dugme ima svoju podlogu.
pub trait Button {
    fn paint(&self) -> Look;
}

/// AbstractProduct: polje za unos takođe.
pub trait Field {
    fn paint(&self) -> Look;
}

/// AbstractProduct: kućica je providna, pa mora da zna podlogu prozora.
pub trait Checkbox {
    fn paint(&self, window: u8) -> Look;
}

/// AbstractFactory: po jedna metoda za svaki deo. Izbor porodice je
/// izbor jednog objekta, pa delovi ne mogu da se razmimoiđu.
pub trait GuiFactory {
    fn window(&self) -> u8;
    fn button(&self) -> Box<dyn Button>;
    fn field(&self) -> Box<dyn Field>;
    fn checkbox(&self) -> Box<dyn Checkbox>;
}

// ----- porodica svetlih delova -----
struct LightButton;
impl Button for LightButton {
    fn paint(&self) -> Look {
        look(100, 40)
    }
}

struct LightField;
impl Field for LightField {
    fn paint(&self) -> Look {
        look(10, 100)
    }
}

struct LightCheckbox;
impl Checkbox for LightCheckbox {
    fn paint(&self, window: u8) -> Look {
        look(10, window)
    }
}

/// ConcreteFactory: sve što napravi pripada svetloj temi.
pub struct LightFactory;

impl GuiFactory for LightFactory {
    fn window(&self) -> u8 {
        96
    }
    fn button(&self) -> Box<dyn Button> {
        Box::new(LightButton)
    }
    fn field(&self) -> Box<dyn Field> {
        Box::new(LightField)
    }
    fn checkbox(&self) -> Box<dyn Checkbox> {
        Box::new(LightCheckbox)
    }
}

// ----- porodica tamnih delova -----
struct DarkButton;
impl Button for DarkButton {
    fn paint(&self) -> Look {
        look(5, 75)
    }
}

struct DarkField;
impl Field for DarkField {
    fn paint(&self) -> Look {
        look(90, 25)
    }
}

struct DarkCheckbox;
impl Checkbox for DarkCheckbox {
    fn paint(&self, window: u8) -> Look {
        look(90, window)
    }
}

/// ConcreteFactory: sve što napravi pripada tamnoj temi.
pub struct DarkFactory;

impl GuiFactory for DarkFactory {
    fn window(&self) -> u8 {
        14
    }
    fn button(&self) -> Box<dyn Button> {
        Box::new(DarkButton)
    }
    fn field(&self) -> Box<dyn Field> {
        Box::new(DarkField)
    }
    fn checkbox(&self) -> Box<dyn Checkbox> {
        Box::new(DarkCheckbox)
    }
}

/// Jedino mesto u programu na kome se tema bira.
pub fn factory_for(theme: &str) -> Option<Box<dyn GuiFactory>> {
    match theme {
        "svetla" => Some(Box::new(LightFactory)),
        "tamna" => Some(Box::new(DarkFactory)),
        _ => None,
    }
}

/// Klijent: traži delove od fabrike i ne pominje nijednu temu.
/// Vraća koliko delova ne može da se pročita (razlika manja od 50).
pub fn unreadable(gui: &dyn GuiFactory, parts: &[&str]) -> usize {
    let window = gui.window();
    let mut count = 0;
    for &part in parts {
        let seen = match part {
            "dugme" => gui.button().paint(),
            "polje" => gui.field().paint(),
            _ => gui.checkbox().paint(window),
        };
        if seen.text.abs_diff(seen.back) < 50 {
            count += 1;
        }
    }
    count
}
